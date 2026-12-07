import { Link, Navigate, Outlet, useLocation } from "@tanstack/react-router";
import { entities } from "../../features/atelier/entities";
import { useSession } from "../../store/session";

export function Workspace() {
  const token = useSession((state) => state.token);
  const signOut = useSession((state) => state.signOut);
  const { pathname } = useLocation();

  if (pathname === "/login" || pathname === "/login/") return <Outlet />;
  if (!token) return <Navigate to="/login" replace />;

  return <div className="workspace">
    <aside className="sidebar">
      <Link to="/" className="brand"><span className="brand-mark" aria-hidden="true">✂</span> Ательє</Link>
      <nav aria-label="Розділи ательє">
        <Link to="/" activeOptions={{ exact: true }}>Огляд</Link>
        {Object.values(entities).map((entity) => <Link key={entity.path} to="/$resource" params={{ resource: entity.path }}>{entity.title}</Link>)}
        <Link to="/reports">Звіти</Link>
      </nav>
      <button className="button secondary logout" onClick={() => signOut()}>Вийти</button>
    </aside>
    <main className="workspace-main"><Outlet /></main>
  </div>;
}
