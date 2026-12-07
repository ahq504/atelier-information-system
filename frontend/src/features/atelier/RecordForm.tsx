import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueries } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { errorMessage } from "../../common/api";
import { RequestState } from "../../components/ui/RequestState";
import { entities, rowName } from "./entities";
import { listOptions, useRecordMutations } from "./queries";
import { rowId, type Entity, type Row, type Values } from "./model";
import { recordSchema, toPayload } from "./validation";

export function RecordForm({ entity, record }: { entity: Entity; record?: Row }) {
  const navigate = useNavigate();
  const { save } = useRecordMutations(entity.path);
  const fields = entity.fields.filter((field) => field.source);
  const lookups = useQueries({ queries: fields.flatMap((field) => field.source ? [listOptions(field.source)] : []) });
  const defaults: Values = {};
  for (const field of entity.fields) defaults[field.name] = String(record?.[field.name] ?? field.choices?.[0] ?? "");
  const { register, handleSubmit, formState: { errors } } = useForm<Values>({
    defaultValues: defaults,
    resolver: zodResolver(recordSchema(entity)),
  });

  async function submit(values: Values) {
    const saved = await save.mutateAsync({ id: record ? rowId(entity, record) : undefined, data: toPayload(entity, values, !!record) }).catch(() => undefined);
    if (saved) await navigate({ to: "/$resource/$id", params: { resource: entity.path, id: rowId(entity, saved) } });
  }

  return <section>
    <Link className="back" to="/$resource" params={{ resource: entity.path }}>← {entity.title}</Link>
    <h1>{record ? "Редагувати запис" : "Новий запис"} <span className="subtitle">/ {entity.singular}</span></h1>
    <form className="panel max-w-3xl" noValidate onSubmit={handleSubmit(submit)}>
      <div className="grid gap-5 sm:grid-cols-2">
        {entity.fields.map((field) => {
          const index = fields.indexOf(field);
          const lookup = lookups[index];
          const source = field.source;
          const options = lookup?.data?.filter((row) => !field.tailor || row["employee_position"] === "майстер");
          const locked = !!record && entity.keys.includes(field.name);
          const message = errors[field.name]?.message;
          const input = {
            ...register(field.name),
            id: field.name,
            "aria-invalid": !!message,
            "aria-describedby": message ? `${field.name}-error` : undefined,
            className: "control",
          };
          return <div key={field.name} className={field.kind === "note" ? "sm:col-span-2" : ""}>
            <label htmlFor={field.name}>{field.label}{field.optional ? "" : " *"}</label>
            {field.kind === "relation" && source ? (
              <>
                {lookup?.isSuccess ? <select {...input} disabled={locked}>
                  <option value="">Оберіть значення</option>
                  {options?.map((row) => {
                    const id = rowId(entities[source], row);
                    return <option key={id} value={id}>{rowName(source, row)}</option>;
                  })}
                </select> : <select id={field.name} className="control" disabled>
                  <option>{lookup?.isPending ? "Завантаження…" : "Дані недоступні"}</option>
                </select>}
                {lookup?.isError && <RequestState error={lookup.error} retry={() => void lookup.refetch()} />}
              </>
            ) : field.kind === "select" ? (
              <select {...input}>{field.choices?.map((choice) => <option key={choice}>{choice}</option>)}</select>
            ) : field.kind === "note" ? <textarea {...input} rows={4} /> : (
              <input {...input} type={["date", "time", "email"].includes(field.kind) ? field.kind : "text"}
                step={field.kind === "time" ? 1 : undefined}
                inputMode={["money", "quantity"].includes(field.kind) ? "decimal" : undefined} />
            )}
            {message && <p className="field-error" id={`${field.name}-error`} role="alert">{message}</p>}
          </div>;
        })}
      </div>
      {save.isError && <p className="field-error mt-4" role="alert">{errorMessage(save.error)}</p>}
      <div className="mt-7 flex flex-wrap gap-3">
        <button className="button" disabled={save.isPending || lookups.some((query) => query.isPending || query.isError)}>
          {save.isPending ? "Збереження…" : "Зберегти"}
        </button>
        <Link className="button secondary" to="/$resource" params={{ resource: entity.path }}>Скасувати</Link>
      </div>
    </form>
  </section>;
}
