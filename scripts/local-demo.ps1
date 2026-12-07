param(
    [Parameter(Mandatory = $true)]
    [ValidateSet('Start', 'Stop')]
    [string] $Action
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$backend = Join-Path $root 'backend'
$frontend = Join-Path $root 'frontend'
$site = 'http://localhost:5173'
$composeArgs = @('compose', '--project-name', 'backend', '--project-directory', $backend,
    '-f', (Join-Path $backend 'docker-compose.yml'), '-f', (Join-Path $backend 'docker-compose.dev.yml'))
$services = @('db_postgres', 'be_boilerplate')

function Test-Docker {
    $ErrorActionPreference = 'Continue'
    & docker.exe info --format '{{.ServerVersion}}' 2>$null | Out-Null
    return ($LASTEXITCODE -eq 0)
}

function Invoke-Compose {
    & docker.exe @composeArgs @args
    if ($LASTEXITCODE -ne 0) { throw "Docker Compose failed (exit $LASTEXITCODE)." }
}

function Assert-ComposeDirectory {
    $ids = @(Invoke-Compose ps --all --quiet @services)
    if ($ids.Count -eq 0) { return }
    $details = & docker.exe inspect @ids
    if ($LASTEXITCODE -ne 0) { throw 'Could not verify the project containers.' }
    foreach ($container in ($details | Out-String | ConvertFrom-Json)) {
        $checkout = $container.Config.Labels.'com.docker.compose.project.working_dir'
        if (-not $checkout -or (Get-CanonicalPath $checkout) -ne (Get-CanonicalPath $backend)) {
            throw 'The Docker project named backend belongs to another directory. Run this script from the checkout that owns those containers.'
        }
    }
}

function Get-CanonicalPath([string] $Path) {
    return [IO.Path]::GetFullPath($Path).TrimEnd('\', '/')
}

function Get-FrontendListener {
    $ErrorActionPreference = 'Continue'
    $connections = @(Get-NetTCPConnection -State Listen -LocalPort 5173 -ErrorAction SilentlyContinue)
    foreach ($listenerId in ($connections.OwningProcess | Sort-Object -Unique)) {
        if (-not $listenerId) { continue }
        $process = Get-CimInstance Win32_Process -Filter "ProcessId=$listenerId" -ErrorAction Stop
        if (-not $process) { continue }
        $command = $process.CommandLine
        $nodeModules = (Join-Path $frontend 'node_modules') + '\'
        if ($process.Name -ne 'node.exe' -or -not $command -or
            $command.IndexOf($nodeModules, [StringComparison]::OrdinalIgnoreCase) -lt 0 -or
            $command -notmatch '[\\/]vite[\\/]bin[\\/]vite\.js(?:["\s]|$)') {
            throw "Port 5173 is occupied by another process (PID $listenerId)."
        }
        $process
    }
}

function Get-HttpStatus([string] $Uri, [string] $Method = 'GET', [string] $Body = '') {
    try {
        $options = @{ Uri = $Uri; Method = $Method; UseBasicParsing = $true; TimeoutSec = 2 }
        if ($Body) {
            $options.ContentType = 'application/json'
            $options.Body = $Body
        }
        return [int](Invoke-WebRequest @options).StatusCode
    } catch {
        if ($_.Exception.Response) { return [int]$_.Exception.Response.StatusCode }
        return 0
    }
}

function Test-BackendReady {
    if ((Get-HttpStatus 'http://localhost:4000/v1/clients') -ne 401) { return $false }
    # This account does not exist. The expected 404 comes after a successful database lookup.
    $probe = '{"email":"atelier-readiness@example.invalid","password":"readiness-check"}'
    return ((Get-HttpStatus 'http://localhost:4000/v1/auth/login' POST $probe) -eq 404)
}

function Wait-Until([string] $Name, [int] $Seconds, [scriptblock] $Condition) {
    $deadline = (Get-Date).AddSeconds($Seconds)
    do {
        if (& $Condition) { return }
        Start-Sleep -Seconds 1
    } while ((Get-Date) -lt $deadline)
    throw "$Name did not become ready in $Seconds seconds."
}

function Start-Atelier {
    if (-not (Get-Command docker.exe -ErrorAction SilentlyContinue)) {
        throw 'Docker CLI was not found. Open or install Docker Desktop.'
    }
    if (-not (Test-Docker)) {
        throw 'Docker Desktop is not ready. Open it, wait for the engine to start, and run start.bat again.'
    }
    if (-not (Test-Path -LiteralPath (Join-Path $backend '.env'))) {
        throw 'backend\.env is missing. Restore your local configuration before starting the project.'
    }
    $null = Get-FrontendListener
    if (-not (Get-Command pnpm.cmd -ErrorAction SilentlyContinue)) {
        throw 'pnpm.cmd was not found on PATH.'
    }
    if (-not (Test-Path -LiteralPath (Join-Path $frontend 'node_modules\.bin\vite.cmd'))) {
        throw 'Frontend dependencies are missing. Run pnpm.cmd install --frozen-lockfile in frontend.'
    }

    Assert-ComposeDirectory
    Write-Host 'Starting PostgreSQL and backend with Docker Compose...'
    Invoke-Compose up --detach --no-recreate @services
    Write-Host 'Waiting for the backend and its database connection on port 4000...'
    try {
        Wait-Until 'Backend' 120 { Test-BackendReady }
    } catch {
        throw 'Backend is unavailable on port 4000. In backend, run docker compose -f docker-compose.yml -f docker-compose.dev.yml logs --tail 60 be_boilerplate.'
    }

    if (@(Get-FrontendListener).Count -eq 0) {
        Write-Host 'Starting Vite in a separate window...'
        $viteWindow = Start-Process -FilePath $env:ComSpec -ArgumentList '/d /c pnpm.cmd run dev' -WorkingDirectory $frontend -PassThru
    } else {
        $viteWindow = $null
        Write-Host 'Frontend is already running. Reusing the existing process.'
    }
    Wait-Until 'Frontend on port 5173' 35 {
        if ($viteWindow -and $viteWindow.HasExited) { throw 'pnpm.cmd run dev exited. Open a terminal in frontend and run that command to see the error.' }
        return (@(Get-FrontendListener).Count -gt 0 -and (Get-HttpStatus "$site/@vite/client") -eq 200)
    }
    Write-Host "Atelier is ready at $site"
    Start-Process $site
}

function Stop-Atelier {
    Write-Host 'To stop the frontend, press Ctrl+C in the terminal running Vite.'
    if (-not (Get-Command docker.exe -ErrorAction SilentlyContinue) -or -not (Test-Docker)) {
        throw 'Docker Desktop is unavailable. Container status could not be verified.'
    }
    Assert-ComposeDirectory
    if (@(Invoke-Compose ps --all --quiet @services).Count -gt 0) {
        Invoke-Compose stop --timeout 20 be_boilerplate db_postgres
    }
    Write-Host 'Project containers stopped. The PostgreSQL volume was retained.'
}

$hash = [Security.Cryptography.SHA256]::Create()
try { $lockId = [BitConverter]::ToString($hash.ComputeHash([Text.Encoding]::UTF8.GetBytes($root.ToUpperInvariant()))).Replace('-', '') }
finally { $hash.Dispose() }
$mutex = New-Object Threading.Mutex($false, "Local\AtelierDemo-$lockId")
$hasLock = $false
try {
    try { $hasLock = $mutex.WaitOne(0) }
    catch [Threading.AbandonedMutexException] { $hasLock = $true }
    if (-not $hasLock) { throw 'Another Atelier start or stop is already in progress.' }
    if ($Action -eq 'Start') { Start-Atelier } else { Stop-Atelier }
} catch {
    [Console]::Error.WriteLine($_.Exception.Message)
    exit 1
} finally {
    if ($hasLock) { $mutex.ReleaseMutex() }
    $mutex.Dispose()
}
