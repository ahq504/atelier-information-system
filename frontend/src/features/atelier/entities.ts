import { clients } from "../clients/model";
import { orders } from "../orders/model";
import { field, relation, type Entity, type Resource, type Row } from "./model";

export const entities: Record<Resource, Entity> = {
  clients, orders,
  appointments: {
    path: "appointments", title: "Запис на прийом", singular: "Запис на прийом", keys: ["appointment_id"],
    fields: [
      relation("client_id", "Клієнт", "clients", "client"),
      field("appointment_date", "Дата", "date"), field("appointment_time", "Час", "time"),
      field("appointment_status", "Статус", "select", { choices: ["заплановано", "підтверджено", "завершено", "скасовано"] }),
      field("appointment_comments", "Коментар", "note", { optional: true }),
    ],
    columns: ["client_id", "appointment_date", "appointment_time", "appointment_status"],
  },
  fittings: {
    path: "fittings", title: "Примірки", singular: "Примірка", keys: ["fitting_id"],
    fields: [
      relation("order_id", "Замовлення", "orders", "order"),
      relation("employee_id", "Майстер", "employees", "employee", true),
      field("fitting_date", "Дата примірки", "date"), field("fitting_time", "Час", "time"),
    ],
    columns: ["order_id", "employee_id", "fitting_date", "fitting_time"],
  },
  employees: {
    path: "employees", title: "Співробітники", singular: "Співробітник", keys: ["employee_id"],
    fields: [
      field("employee_name", "Ім’я та прізвище", "text", { max: 100 }),
      field("employee_position", "Посада", "select", { choices: ["адміністратор", "менеджер", "майстер"] }),
      field("employee_phone", "Телефон", "text", { max: 20 }),
      field("salary", "Зарплата, грн", "money"),
    ],
    columns: ["employee_name", "employee_position", "employee_phone", "salary"],
  },
  services: {
    path: "services", title: "Послуги", singular: "Послуга", keys: ["service_id"],
    fields: [
      field("service_name", "Назва послуги", "text", { max: 100 }),
      field("service_type", "Тип послуги", "select", { choices: ["пошив", "ремонт", "інше"] }),
      field("service_price", "Ціна, грн", "money"),
      field("service_description", "Опис", "note", { optional: true }),
    ],
    columns: ["service_name", "service_type", "service_price"],
  },
  materials: {
    path: "materials", title: "Матеріали", singular: "Матеріал", keys: ["material_id"],
    fields: [
      field("material_name", "Назва матеріалу", "text", { max: 100 }),
      field("material_type", "Тип матеріалу", "text", { max: 50 }),
      field("material_unit", "Одиниця виміру", "text", { max: 20 }),
      field("material_price", "Ціна за одиницю, грн", "money"),
      field("stock", "Залишок", "money"),
    ],
    columns: ["material_name", "material_type", "material_unit", "material_price", "stock"],
  },
  "order-materials": {
    path: "order-materials", title: "Витрати матеріалів", singular: "Витрата матеріалу", keys: ["order_id", "material_id"],
    fields: [
      relation("order_id", "Замовлення", "orders", "order"),
      relation("material_id", "Матеріал", "materials", "material"),
      field("quantity", "Кількість", "quantity"),
      field("unit_price", "Ціна за одиницю, грн", "money"),
    ],
    columns: ["order_id", "material_id", "quantity", "unit_price"],
  },
};

export function rowName(path: Resource, row: Row) {
  if (path === "orders") {
    const client = row["client"];
    const name = client && typeof client === "object" ? client["client_name"] : "";
    return `Замовлення №${String(row["order_id"])}${name ? ` · ${String(name)}` : ""}`;
  }
  const names: Partial<Record<Resource, string>> = { clients: "client_name", employees: "employee_name", services: "service_name", materials: "material_name" };
  const key = names[path];
  return key ? String(row[key]) : entities[path].singular;
}
