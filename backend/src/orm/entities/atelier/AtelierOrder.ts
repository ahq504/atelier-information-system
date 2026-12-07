import { Entity, Column, PrimaryGeneratedColumn, Check, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Client } from './Client';
import { Employee } from './Employee';
import { Fitting } from './Fitting';
import { OrderMaterial } from './OrderMaterial';
import { Service } from './Service';

@Entity('orders')
@Check("\"order_deadline\" >= \"order_date\"")
@Check("\"order_status\" IN ('прийнято','в роботі','готово','видано')")
export class AtelierOrder {
  @PrimaryGeneratedColumn()
  order_id: number;

  @Column({ type: 'integer' })
  client_id: number;

  @Column({ type: 'integer' })
  employee_id: number;

  @Column({ type: 'integer' })
  service_id: number;

  @Column({ type: 'date' })
  order_date: string;

  @Column({ type: 'date' })
  order_deadline: string;

  @Column({ type: 'varchar', length: 20, default: 'прийнято' })
  order_status: string;

  @Column({ type: 'text', nullable: true })
  order_comments: string;

  @ManyToOne(() => Client, item => item.orders_client, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'client_id' })
  client: Client;

  @ManyToOne(() => Employee, item => item.orders_employee, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;

  @ManyToOne(() => Service, item => item.orders_service, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'service_id' })
  service: Service;

  @OneToMany(() => OrderMaterial, item => item.order)
  order_materials_order: OrderMaterial[];

  @OneToMany(() => Fitting, item => item.order)
  fittings_order: Fitting[];

}
