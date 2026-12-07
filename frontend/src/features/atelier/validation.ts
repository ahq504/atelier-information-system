import { z } from "zod";
import type { Entity, Field, Payload, Values } from "./model";

function rule(field: Field) {
  let schema = z.string().trim();
  if (!field.optional) schema = schema.min(1, "Заповніть це поле.");
  if (field.max) schema = schema.max(field.max, `Максимум ${field.max} символів.`);
  switch (field.kind) {
    case "email": return field.optional ? z.union([z.literal(""), schema.pipe(z.email("Введіть коректну електронну пошту."))]) : schema.pipe(z.email("Введіть коректну електронну пошту."));
    case "date": return schema.pipe(z.iso.date("Вкажіть коректну дату."));
    case "time": return schema.regex(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, "Вкажіть коректний час.");
    case "select": return schema.refine((value) => field.choices?.includes(value), "Оберіть значення зі списку.");
    case "relation": return schema.regex(/^[1-9]\d*$/, "Оберіть значення зі списку.");
    case "money":
    case "quantity":
      return schema.refine((value) => /^\d{1,8}([.,]\d{1,2})?$/.test(value) &&
        (field.kind !== "quantity" || Number(value.replace(",", ".")) > 0),
      "Введіть число з точністю до двох знаків після коми.");
    default: return schema;
  }
}

export function recordSchema(entity: Entity) {
  const shape: Record<string, z.ZodType<string, string>> = {};
  for (const field of entity.fields) shape[field.name] = rule(field);
  return z.object(shape).superRefine((values, ctx) => {
    const date = values["order_date"];
    const deadline = values["order_deadline"];
    if (entity.path === "orders" && date && deadline && deadline < date) {
      ctx.addIssue({ code: "custom", path: ["order_deadline"], message: "Термін не може передувати даті прийняття." });
    }
  });
}

export function toPayload(entity: Entity, values: Values, editing: boolean): Payload {
  const output: Payload = {};
  for (const field of entity.fields) {
    if (editing && entity.keys.includes(field.name)) continue;
    const value = values[field.name] ?? "";
    output[field.name] = ["relation", "money", "quantity"].includes(field.kind)
      ? Number(value.replace(",", "."))
      : field.optional && value === "" ? null : value;
  }
  return output;
}
