import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, type ApiResponse } from "../../common/api";
import { RequestState } from "../../components/ui/RequestState";
import { useClients } from "../clients/queries";

const reports = {
  materials: { title: "Витратні матеріали за датою замовлення", headers: {
    client_name: "Клієнт", order_id: "Замовлення", order_date: "Дата", material_name: "Матеріал",
    quantity: "Кількість", material_unit: "Одиниця", unit_price: "Ціна, грн", total: "Сума, грн",
  } },
  workload: { title: "Замовлення на пошив за останній місяць", headers: {
    employee_name: "Майстер", order_count: "Кількість замовлень",
  } },
  fittings: { title: "Примірки клієнта", headers: {
    client_name: "Клієнт", order_id: "Замовлення", fitting_date: "Дата", fitting_time: "Час", tailor: "Майстер",
  } },
};

type ReportKind = keyof typeof reports;
type Filters = { clientId?: string; date?: string };

function Report({ kind }: { kind: ReportKind }) {
  const clients = useClients();
  const { title, headers } = reports[kind];
  const [filters, setFilters] = useState<Filters>();
  const query = useQuery({
    queryKey: ["atelier", "reports", kind, filters],
    enabled: filters !== undefined,
    queryFn: async ({ signal }) =>
      (await api.get<ApiResponse<Record<string, string | number>[]>>(`/reports/${kind}`, { params: filters, signal })).data.data,
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next = { clientId: String(data.get("clientId") || "") || undefined, date: String(data.get("date") || "") || undefined };
    if (JSON.stringify(filters) === JSON.stringify(next)) void query.refetch();
    else setFilters(next);
  }

  return <section className="panel">
    <h2>{title}</h2>
    <form className="mt-4 flex flex-wrap items-end gap-3" onSubmit={submit}>
      {kind !== "workload" && <div>
        <label htmlFor={`${kind}-client`}>Клієнт</label>
        <select className="control" id={`${kind}-client`} name="clientId" required disabled={!clients.data?.length}>
          <option value="">Оберіть клієнта</option>
          {clients.data?.map((row) => <option value={String(row["client_id"])} key={String(row["client_id"])}>{String(row["client_name"])}</option>)}
        </select>
      </div>}
      {kind === "materials" && <div>
        <label htmlFor="report-date">Дата замовлення</label>
        <input className="control" id="report-date" name="date" type="date" required />
      </div>}
      <button className="button" disabled={query.isFetching || (kind !== "workload" && !clients.data?.length)}>Сформувати</button>
    </form>
    {kind !== "workload" && <RequestState pending={clients.isPending} error={clients.error} retry={() => void clients.refetch()} empty={clients.data?.length === 0 ? "Клієнтів поки немає." : undefined} />}
    {filters && <div className="mt-4">
      {query.isPending || query.isError || !query.data.length
        ? <RequestState pending={query.isPending} error={query.error} retry={() => void query.refetch()} empty="За цими умовами даних немає." />
        : <div className="table-wrap">
          <table>
            <thead><tr>{Object.entries(headers).map(([key, title]) => <th key={key}>{title}</th>)}</tr></thead>
            <tbody>{query.data.map((row, index) => <tr key={index}>
              {Object.keys(headers).map((key) => <td key={key}>{row[key]}</td>)}
            </tr>)}</tbody>
          </table>
        </div>}
    </div>}
  </section>;
}

export function Reports() {
  return <section>
    <h1 className="mb-5">Звіти</h1>
    <div className="grid gap-5">
      <Report kind="materials" />
      <Report kind="workload" />
      <Report kind="fittings" />
    </div>
  </section>;
}
