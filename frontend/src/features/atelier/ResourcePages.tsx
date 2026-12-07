import { Link, useNavigate } from "@tanstack/react-router";
import { useRef } from "react";
import { errorMessage } from "../../common/api";
import { RequestState } from "../../components/ui/RequestState";
import { rowName } from "./entities";
import { rowId, type Entity, type Field, type Row } from "./model";
import { useRecord, useRecordMutations, useRecords } from "./queries";
import { RecordForm } from "./RecordForm";

function display(row: Row, field: Field) {
  const related = field.relation ? row[field.relation] : undefined;
  if (related && typeof related === "object" && field.source) return rowName(field.source, related);
  const value = row[field.name];
  if (value == null || value === "") return "—";
  if (field.kind === "money" || field.kind === "quantity") return new Intl.NumberFormat("uk-UA").format(Number(value));
  if (field.kind === "time") return String(value).slice(0, 5);
  return String(value);
}

export function ListPage({ entity }: { entity: Entity }) {
  const query = useRecords(entity.path);
  const fields = entity.fields.filter((field) => entity.columns.includes(field.name));
  return <section>
    <div className="page-heading">
      <div><h1>{entity.title}</h1>{query.data && <p className="subtitle">Усього записів: {query.data.length}</p>}</div>
      <Link className="button" to="/$resource/new" params={{ resource: entity.path }}>+ Створити запис</Link>
    </div>
    {query.isPending || query.isError || !query.data.length
      ? <RequestState pending={query.isPending} error={query.error} retry={() => void query.refetch()} empty="Записів поки немає." />
      : <div className="table-wrap">
        <table>
          <thead><tr>{fields.map((field) => <th key={field.name}>{field.label}</th>)}<th>Дії</th></tr></thead>
          <tbody>{query.data.map((row) => {
            const id = rowId(entity, row);
            return <tr key={id}>
              {fields.map((field) => <td key={field.name}>
                {field.kind === "select" ? <span className="badge">{display(row, field)}</span> : display(row, field)}
              </td>)}
              <td><Link className="text-link" to="/$resource/$id" params={{ resource: entity.path, id }}>Переглянути</Link></td>
            </tr>;
          })}</tbody>
        </table>
      </div>}
  </section>;
}

export function EditPage({ entity, id }: { entity: Entity; id: string }) {
  const query = useRecord(entity.path, id);
  if (!query.data) return <RequestState pending={query.isPending} error={query.error} retry={() => void query.refetch()} />;
  return <RecordForm key={id} entity={entity} record={query.data} />;
}

export function DetailPage({ entity, id }: { entity: Entity; id: string }) {
  const query = useRecord(entity.path, id);
  const { remove } = useRecordMutations(entity.path);
  const dialog = useRef<HTMLDialogElement>(null);
  const navigate = useNavigate();
  if (!query.data) return <RequestState pending={query.isPending} error={query.error} retry={() => void query.refetch()} />;
  const record = query.data;

  async function deleteRecord() {
    try { await remove.mutateAsync(id); } catch { return; }
    await navigate({ to: "/$resource", params: { resource: entity.path } });
  }

  return <section>
    <Link className="back" to="/$resource" params={{ resource: entity.path }}>← {entity.title}</Link>
    <div className="page-heading">
      <h1>{rowName(entity.path, record)}</h1>
      <Link className="button" to="/$resource/$id/edit" params={{ resource: entity.path, id }}>Редагувати</Link>
    </div>
    <dl className="panel grid gap-5 sm:grid-cols-2">
      {entity.fields.map((field) => <div key={field.name}><dt>{field.label}</dt><dd className="whitespace-pre-wrap">{display(record, field)}</dd></div>)}
    </dl>
    <button className="button danger mt-6" onClick={() => { remove.reset(); dialog.current?.showModal(); }}>Видалити запис</button>
    <dialog ref={dialog} aria-labelledby="delete-title" className="panel modal" onCancel={(event) => {
      if (remove.isPending) event.preventDefault();
    }}>
      <h2 id="delete-title">Видалити запис?</h2>
      <p className="subtitle mt-2">{rowName(entity.path, record)}. Цю дію неможливо скасувати.</p>
      {remove.isError && <p className="field-error mt-3" role="alert">{errorMessage(remove.error)}</p>}
      <div className="mt-6 flex gap-3">
        <button className="button secondary" disabled={remove.isPending} onClick={() => dialog.current?.close()}>Скасувати</button>
        <button className="button danger" disabled={remove.isPending} onClick={() => void deleteRecord()}>
          {remove.isPending ? "Видалення…" : "Підтвердити видалення"}
        </button>
      </div>
    </dialog>
  </section>;
}
