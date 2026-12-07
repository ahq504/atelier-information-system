import { Link } from "@tanstack/react-router";
import { RequestState } from "../components/ui/RequestState";
import { useClients } from "../features/clients/queries";
import { useOrders } from "../features/orders/queries";
import { useRecords } from "../features/atelier/queries";
import { entities } from "../features/atelier/entities";

export function Dashboard() {
  const clients = useClients();
  const orders = useOrders();
  const appointments = useRecords("appointments");
  const fittings = useRecords("fittings");
  const cards = [
    { entity: entities.clients, query: clients, symbol: "К" },
    { entity: entities.orders, query: orders, symbol: "З" },
    { entity: entities.appointments, query: appointments, symbol: "П" },
    { entity: entities.fittings, query: fittings, symbol: "М" },
  ];
  return <section>
    <div className="dashboard-hero">
      <div>
        <h1>Робочий простір ательє</h1>
        <p>Ведіть замовлення від прийняття до видачі та плануйте примірки.</p>
        <Link className="button mt-6" to="/$resource/new" params={{ resource: "orders" }}>+ Нове замовлення</Link>
      </div>
      <div className="hero-stitch" aria-hidden="true">✂</div>
    </div>
    <h2 className="mt-8 mb-4">Огляд роботи</h2>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ entity, query, symbol }) => <article className="panel metric" key={entity.path}>
        <span className="metric-symbol" aria-hidden="true">{symbol}</span>
        <h3><Link className="text-link" to="/$resource" params={{ resource: entity.path }}>{entity.title}</Link></h3>
        {query.isPending || query.isError
          ? <RequestState pending={query.isPending} error={query.error} retry={() => void query.refetch()} />
          : <p className="metric-number">{query.data.length}</p>}
      </article>)}
    </div>
  </section>;
}
