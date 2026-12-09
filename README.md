# Інформаційна система ательє

Вебзастосунок для обліку замовлень ательє, планування прийомів і примірок та реєстрації витрат матеріалів. Україномовний інтерфейс працює з REST API та PostgreSQL.

## Основні можливості

- Ведення довідників клієнтів, працівників, послуг і матеріалів.
- Оформлення замовлень, призначення майстра й послуги, облік термінів і статусів, зокрема видачі виробу.
- Планування прийомів і примірок, облік витрачених матеріалів за замовленням.
- Звіти про матеріали за клієнтом і датою, навантаження майстрів та примірки клієнта.
- Вхід із JWT, адміністративний доступ до ресурсів і валідація введених даних.

## Стек технологій

| Рівень | Технології |
| --- | --- |
| Інтерфейс | React 19, TypeScript, Vite 8, Tailwind CSS |
| Навігація та дані | TanStack Router, TanStack Query, Axios, Zustand |
| Форми | React Hook Form, Zod |
| API і база даних | Node.js 22, Express 4, TypeORM 0.2, PostgreSQL 14 |
| Середовище й тести | Docker Compose, Vitest, Playwright, Postman |

## Архітектура

React-клієнт надсилає HTTP-запити через Axios до Express API під `/v1`. Express перевіряє JWT і вхідні дані. Контролери делегують операції сервісам, які використовують TypeORM або параметризовані SQL-запити. PostgreSQL зберігає записи та забезпечує цілісність зв’язків.

```mermaid
flowchart LR
  UI["React"] -->|"HTTP /v1 · JWT"| API["Express"]
  API --> S["Сервіси й репозиторії TypeORM"]
  S --> DB["PostgreSQL"]
```

## Модель даних і REST API (ЛР №5)

| Сутність | Призначення та зв’язки |
| --- | --- |
| Клієнт (`client`) | Контактні дані. Один клієнт може мати багато замовлень і записів на прийом. |
| Працівник (`employee`) | Контакти, посада й оклад. Працівник із посадою майстра виконує замовлення та проводить примірки. |
| Послуга (`service`) | Назва, тип, опис і ціна. Одну послугу можна зазначити в багатьох замовленнях. |
| Матеріал (`material`) | Назва, вид, одиниця виміру, поточна ціна та залишок. Матеріал може використовуватися в кількох замовленнях. |
| Замовлення (`orders`) | Дати, статус і коментар. Посилається на клієнта, майстра й послугу. Може мати кілька примірок і витрат матеріалів. |
| Витрата матеріалу (`order_material`) | Зв’язує замовлення й матеріал за складеним ключем `(order_id, material_id)`. Зберігає кількість і ціну одиниці на момент обліку. |
| Примірка (`fitting`) | Дата й час, посилання на замовлення та майстра, який проводить примірку. |
| Запис на прийом (`appointment`) | Дата, час, статус і коментар. Посилається на клієнта й може існувати до оформлення замовлення. |

[ER-діаграма, ключі та нормалізація](docs/database.md).

### Ендпоінти ательє

Усі шляхи наведено відносно `/v1`. Для кожного ресурсу `R` доступні `GET R` (список), `POST R` (створення), `GET R/:id` (картка), `PATCH R/:id` або `PUT R/:id` (часткова зміна) та `DELETE R/:id` (видалення). Ці операції вимагають JWT і ролі адміністратора.

| Ресурс | Шлях | Ідентифікатор | Вкладені об’єкти |
| --- | --- | --- | --- |
| Клієнти | `/clients` | `client_id` | — |
| Працівники | `/employees` | `employee_id` | — |
| Послуги | `/services` | `service_id` | — |
| Матеріали | `/materials` | `material_id` | — |
| Замовлення | `/orders` | `order_id` | `client`, `employee`, `service` |
| Витрати матеріалів | `/order-materials` | `order_id-material_id` | `order`, `material` |
| Примірки | `/fittings` | `fitting_id` | `order`, `employee` |
| Прийоми | `/appointments` | `appointment_id` | `client` |

| Метод і шлях | Призначення |
| --- | --- |
| `POST /auth/login`, `POST /auth/register`, `POST /auth/change-password` | Вхід, реєстрація та зміна пароля |
| `GET /users`, `GET /users/:id`, `PATCH /users/:id`, `DELETE /users/:id` | Список, перегляд, редагування й видалення облікових записів |
| `GET /reports/materials?clientId=…&date=YYYY-MM-DD` | Витрата матеріалів за клієнтом і датою |
| `GET /reports/workload` | Кількість замовлень на пошив за останній місяць за майстрами |
| `GET /reports/fittings?clientId=…` | Примірки клієнта |

Запити читання та редагування повертають `200 OK`, створення — `201 Created`, видалення — `204 No Content`. Успішна відповідь з тілом має поля `message` та `data`. Відсутній запис дає `404`, конфлікт унікальності або зовнішнього ключа — `409`. [Postman-колекція](backend/postman/Atelier.postman_collection.json).

## Серверні шари й валідація (ЛР №6)

| Шар | Відповідальність |
| --- | --- |
| Middleware | Перевіряє JWT, роль і поля тіла перед передаванням запиту контролеру. |
| Controller | Перетворює HTTP-запит на виклик сервісу, формує статус і тіло відповіді та передає помилки далі. |
| Service | Реалізує CRUD і правила ательє, зокрема призначення майстра та перевірку терміну замовлення. |
| Repository | Репозиторій TypeORM виконує операції PostgreSQL за ключем і завантажує зв’язки. Сервіс отримує його через `getRepository`. |
| DTO | Формує відповідь з явно визначених полів, перетворює грошові значення й додає вкладені об’єкти. |

### Middleware перевірки тіла

Перевірка відсіює невалідні значення до звернення до сервісу. Після перевірки контролер отримує лише поля, оголошені для ресурсу. Фрагмент з [validateAtelier.ts](backend/src/middleware/validation/atelier/validateAtelier.ts).

```ts
    if (Object.keys(output).length === 0) return fail('No valid fields supplied');
    req.body = output;
    return next();
```

### DTO відповіді

Конструктор створює вкладений DTO для кожного заявленого зв’язку. Аргумент `false` зупиняє рекурсивне розгортання на наступному рівні. Фрагмент з [AtelierResponseDTO.ts](backend/src/dto/AtelierResponseDTO.ts).

```ts
    if (includeRelations) {
      Object.keys(resource.relations).forEach(key => {
        const related = entity[key];
        output[key] = related ? new AtelierResponseDTO(resources[resource.relations[key]], related, false) : null;
      });
    }
```

### Сервіс і репозиторій

`findOne` отримує запис за ідентифікатором разом зі зв’язками. Сервіс перетворює відсутній результат репозиторію на `404`. Фрагмент з [AtelierService.ts](backend/src/services/AtelierService.ts).

```ts
  async findOne(id: string) {
    const item = await this.repository.findOne({ where: this.key(id), relations: this.relations });
    if (!item) throw new CustomError(404, 'General', 'Record not found');
    return item;
  }
```

### Перевірка в Postman

Запити надіслано з настільного Postman до локального API. Тимчасовий проксі на `127.0.0.1:14629` додавав авторизацію під час передавання запитів до API та повертав справжні HTTP-статуси й тіла відповідей. У URL на знімках `clients/proof` позначає `clients/25`, а `orders/compact` — `orders/1`. На знімках залишено метод, URL, статус і потрібні дані. JWT та панель профілю приховано.

| Запит до API | Результат |
| --- | --- |
| `POST /v1/clients` | [201 Created — створено контрольного клієнта](docs/screenshots/postman-create.jpg) |
| `GET /v1/clients/25` | [200 OK — отримано створений запис](docs/screenshots/postman-read.jpg) |
| `PATCH /v1/clients/25` | [200 OK — повернуто змінене ім’я](docs/screenshots/postman-update.jpg) |
| `DELETE /v1/clients/25` | [204 No Content — видалено контрольний запис](docs/screenshots/postman-delete.jpg) |
| `GET /v1/orders/1` | [200 OK — вкладені клієнт, майстер і послуга](docs/screenshots/postman-orders.jpg) |
| `POST /v1/clients` із порожнім іменем | [400 Bad Request — Invalid field: client_name](docs/screenshots/postman-validation.jpg) |

## Структура репозиторію

| Каталог | Призначення |
| --- | --- |
| [backend](backend/) | REST API, сутності, міграції, SQL та Postman-колекція |
| [frontend](frontend/) | Інтерфейс, маршрути, форми та браузерні тести |
| [docs](docs/) | Технічна документація та знімки екрана |

## Вимоги до середовища

- Git, Docker Engine або Docker Desktop із Docker Compose v2.
- Node.js 22.13+ у гілці 22 та pnpm 10.34.9.
- Вільні локальні порти `4000` для API, `5173` для Vite та `8432` для PostgreSQL.

## Запуск

### 1. Клонуйте репозиторій і створіть локальні файли середовища

```sh
git clone https://github.com/ahq504/atelier-information-system.git
cd atelier-information-system
```

У PowerShell:

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

У Bash:

```sh
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

У `backend/.env` задайте власний `POSTGRES_PASSWORD` та випадковий `JWT_SECRET`. Ключ можна згенерувати командою `node -p "require('node:crypto').randomBytes(32).toString('hex')"`. Наведені нижче команди використовують `POSTGRES_USER=atelier` та `POSTGRES_DB=boilerplate` із шаблону. Якщо ви змінили ці значення, підставте їх у команди `psql`. Для стандартного локального запуску в `frontend/.env` залиште `VITE_API_URL=http://localhost:4000/v1`. Файли `.env` зберігайте локально.

### 2. Запустіть API та PostgreSQL

З кореня репозиторію:

```sh
cd backend
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d --build db_postgres be_boilerplate
docker compose -f docker-compose.yml -f docker-compose.dev.yml logs -f be_boilerplate
```

Дочекайтеся повідомлення `Database connection success`. Під час запуску контейнер API застосовує міграції та створює демонстраційні облікові записи. Натисніть Ctrl+C, щоб завершити перегляд журналу.

### 3. Заповніть порожні таблиці демонстраційними даними

У каталозі `backend` виконайте команди один раз для нової бази після міграцій:

```sh
docker compose -f docker-compose.yml -f docker-compose.dev.yml cp sql/atelier-demo.sql db_postgres:/tmp/atelier-demo.sql
docker compose -f docker-compose.yml -f docker-compose.dev.yml exec -T db_postgres psql -U atelier -d boilerplate -v ON_ERROR_STOP=1 -f /tmp/atelier-demo.sql
```

Після заповнення для входу використайте адміністративний обліковий запис із [seed користувачів](backend/src/orm/seeds/1590519635401-SeedUsers.ts). Облікові записи seed призначені для ізольованого локального середовища розробки.

### 4. Запустіть інтерфейс

У другому терміналі з кореня репозиторію:

```sh
cd frontend
pnpm install --frozen-lockfile
pnpm run dev
```

У Windows PowerShell використовуйте `pnpm.cmd`. Відкрийте [інтерфейс](http://localhost:5173). Базова адреса API — `http://localhost:4000/v1`.

Щоб завершити роботу, зупиніть Vite через Ctrl+C. У каталозі `backend` виконайте `docker compose -f docker-compose.yml -f docker-compose.dev.yml stop be_boilerplate db_postgres`. Дані залишаться в іменованому томі PostgreSQL.

## Скриншоти інтерфейсу

![Список замовлень ательє](docs/screenshots/orders.png)

![Звіт про навантаження майстрів](docs/screenshots/reports.png)

[Вхід](docs/screenshots/login.png) · [Клієнти](docs/screenshots/clients.png) · [Перевірка форми](docs/screenshots/validation.png)

## Тестування

| Перевірка | Команда та каталог |
| --- | --- |
| Типи API | У `backend`: `docker compose -f docker-compose.yml -f docker-compose.dev.yml exec -T be_boilerplate npm run tsc` |
| HTTP-сценарій | У `backend`: `node scripts/verify-atelier.mjs` |
| Тести компонентів | У `frontend`: `pnpm exec vitest run src` |
| Збірка інтерфейсу | У `frontend`: `pnpm run build` |
| Браузерні сценарії | У `frontend`: `pnpm exec playwright install chromium`, потім `pnpm exec playwright test e2e/atelier.spec.ts --project chromium --workers 1` |

Для HTTP- та браузерних сценаріїв запустіть застосунок, підготуйте демонстраційну базу й задайте у поточному терміналі `ATELIER_EMAIL` та `ATELIER_PASSWORD` для локального адміністратора. Сценарії створюють і видаляють контрольні записи. Для ручної перевірки імпортуйте [Postman-колекцію](backend/postman/Atelier.postman_collection.json).

## Технічна документація

- [REST API і серверна частина](backend/README.md)
- [Вебінтерфейс і тестування](frontend/README.md)
- [Архітектура, сценарії API та результати перевірок](docs/report.md)
- [Модель даних, зв’язки та нормалізація](docs/database.md)
- [SQL-запити для звітів](backend/sql/lab3-queries.sql)
