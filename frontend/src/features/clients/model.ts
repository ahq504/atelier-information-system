import { field, type Entity } from "../atelier/model";

export const clients: Entity = {
  path: "clients", title: "Клієнти", singular: "Клієнт", keys: ["client_id"],
  fields: [
    field("client_name", "Ім’я та прізвище", "text", { max: 100 }),
    field("client_phone", "Телефон", "text", { max: 20 }),
    field("client_email", "Електронна пошта", "email", { max: 100, optional: true }),
  ],
  columns: ["client_name", "client_phone", "client_email"],
};
