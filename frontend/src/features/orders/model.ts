import { field, relation, type Entity } from "../atelier/model";

export const orders: Entity = {
  path: "orders", title: "Замовлення", singular: "Замовлення", keys: ["order_id"],
  fields: [
    relation("client_id", "Клієнт", "clients", "client"),
    relation("employee_id", "Майстер", "employees", "employee", true),
    relation("service_id", "Послуга", "services", "service"),
    field("order_date", "Дата прийняття", "date"),
    field("order_deadline", "Термін виконання", "date"),
    field("order_status", "Статус", "select", { choices: ["прийнято", "в роботі", "готово", "видано"] }),
    field("order_comments", "Коментар", "note", { optional: true }),
  ],
  columns: ["client_id", "employee_id", "service_id", "order_deadline", "order_status"],
};
