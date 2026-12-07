import { ObjectType } from 'typeorm';
import { Client } from '../orm/entities/atelier/Client';
import { Employee } from '../orm/entities/atelier/Employee';
import { Service } from '../orm/entities/atelier/Service';
import { Material } from '../orm/entities/atelier/Material';
import { AtelierOrder } from '../orm/entities/atelier/AtelierOrder';
import { OrderMaterial } from '../orm/entities/atelier/OrderMaterial';
import { Fitting } from '../orm/entities/atelier/Fitting';
import { Appointment } from '../orm/entities/atelier/Appointment';

export interface Field { name: string; kind: string; required: boolean; nullable: boolean; }
export interface Resource { target: ObjectType<any>; path: string; keys: string[]; fields: Field[]; relations: { [key: string]: string }; }
export const resources: { [key: string]: Resource } = {
  Client: {
    target: Client, path: "clients", keys: ["client_id"],
    fields: [
      {"name": "client_name", "kind": "str:100", "required": true, "nullable": false},
      {"name": "client_phone", "kind": "str:20", "required": true, "nullable": false},
      {"name": "client_email", "kind": "email:100", "required": false, "nullable": true},
    ],
    relations: {},
  },
  Employee: {
    target: Employee, path: "employees", keys: ["employee_id"],
    fields: [
      {"name": "employee_name", "kind": "str:100", "required": true, "nullable": false},
      {"name": "employee_position", "kind": "enum:адміністратор|менеджер|майстер", "required": true, "nullable": false},
      {"name": "employee_phone", "kind": "str:20", "required": true, "nullable": false},
      {"name": "salary", "kind": "money", "required": true, "nullable": false},
    ],
    relations: {},
  },
  Service: {
    target: Service, path: "services", keys: ["service_id"],
    fields: [
      {"name": "service_name", "kind": "str:100", "required": true, "nullable": false},
      {"name": "service_description", "kind": "text", "required": false, "nullable": true},
      {"name": "service_price", "kind": "money", "required": true, "nullable": false},
      {"name": "service_type", "kind": "enum:пошив|ремонт|інше", "required": true, "nullable": false},
    ],
    relations: {},
  },
  Material: {
    target: Material, path: "materials", keys: ["material_id"],
    fields: [
      {"name": "material_name", "kind": "str:100", "required": true, "nullable": false},
      {"name": "material_type", "kind": "str:50", "required": true, "nullable": false},
      {"name": "material_unit", "kind": "str:20", "required": true, "nullable": false},
      {"name": "material_price", "kind": "money", "required": true, "nullable": false},
      {"name": "stock", "kind": "money", "required": true, "nullable": false},
    ],
    relations: {},
  },
  AtelierOrder: {
    target: AtelierOrder, path: "orders", keys: ["order_id"],
    fields: [
      {"name": "client_id", "kind": "id", "required": true, "nullable": false},
      {"name": "employee_id", "kind": "id", "required": true, "nullable": false},
      {"name": "service_id", "kind": "id", "required": true, "nullable": false},
      {"name": "order_date", "kind": "date", "required": true, "nullable": false},
      {"name": "order_deadline", "kind": "date", "required": true, "nullable": false},
      {"name": "order_status", "kind": "enum:прийнято|в роботі|готово|видано", "required": false, "nullable": false},
      {"name": "order_comments", "kind": "text", "required": false, "nullable": true},
    ],
    relations: {"client": "Client", "employee": "Employee", "service": "Service"},
  },
  OrderMaterial: {
    target: OrderMaterial, path: "order-materials", keys: ["order_id", "material_id"],
    fields: [
      {"name": "order_id", "kind": "id", "required": true, "nullable": false},
      {"name": "material_id", "kind": "id", "required": true, "nullable": false},
      {"name": "quantity", "kind": "positive", "required": true, "nullable": false},
      {"name": "unit_price", "kind": "money", "required": true, "nullable": false},
    ],
    relations: {"order": "AtelierOrder", "material": "Material"},
  },
  Fitting: {
    target: Fitting, path: "fittings", keys: ["fitting_id"],
    fields: [
      {"name": "order_id", "kind": "id", "required": true, "nullable": false},
      {"name": "employee_id", "kind": "id", "required": true, "nullable": false},
      {"name": "fitting_date", "kind": "date", "required": true, "nullable": false},
      {"name": "fitting_time", "kind": "time", "required": true, "nullable": false},
    ],
    relations: {"order": "AtelierOrder", "employee": "Employee"},
  },
  Appointment: {
    target: Appointment, path: "appointments", keys: ["appointment_id"],
    fields: [
      {"name": "client_id", "kind": "id", "required": true, "nullable": false},
      {"name": "appointment_date", "kind": "date", "required": true, "nullable": false},
      {"name": "appointment_time", "kind": "time", "required": true, "nullable": false},
      {"name": "appointment_status", "kind": "enum:заплановано|підтверджено|завершено|скасовано", "required": false, "nullable": false},
      {"name": "appointment_comments", "kind": "text", "required": false, "nullable": true},
    ],
    relations: {"client": "Client"},
  },
};
