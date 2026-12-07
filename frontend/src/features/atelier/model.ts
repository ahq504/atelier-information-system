export type Resource = "clients" | "orders" | "employees" | "services" | "materials" | "order-materials" | "fittings" | "appointments";
export type Row = { [name: string]: Row | string | number | null };
export type Values = Record<string, string>;
export type Payload = Record<string, string | number | null>;

export interface Field {
  name: string;
  label: string;
  kind: "text" | "email" | "note" | "date" | "time" | "money" | "quantity" | "select" | "relation";
  optional?: boolean;
  max?: number;
  choices?: readonly string[];
  source?: Resource;
  relation?: string;
  tailor?: boolean;
}

export interface Entity {
  path: Resource;
  title: string;
  singular: string;
  keys: string[];
  fields: Field[];
  columns: string[];
}

export const field = (name: string, label: string, kind: Field["kind"] = "text", options: Partial<Field> = {}): Field => ({ name, label, kind, ...options });
export const relation = (name: string, label: string, source: Resource, key: string, tailor = false) =>
  field(name, label, "relation", { source, relation: key, tailor });

export function rowId(entity: Entity, row: Row) {
  return entity.keys.map((key) => String(row[key])).join("-");
}
