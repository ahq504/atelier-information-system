import { Link } from "@tanstack/react-router";

export function NotFound() {
  return <section className="panel"><h1>Сторінку не знайдено</h1><Link className="text-link" to="/">До огляду</Link></section>;
}
