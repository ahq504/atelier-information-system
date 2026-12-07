import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { AtelierOrder } from './AtelierOrder';
import { Employee } from './Employee';

@Entity('fitting')
export class Fitting {
  @PrimaryGeneratedColumn()
  fitting_id: number;

  @Column({ type: 'integer' })
  order_id: number;

  @Column({ type: 'integer' })
  employee_id: number;

  @Column({ type: 'date' })
  fitting_date: string;

  @Column({ type: 'time' })
  fitting_time: string;

  @ManyToOne(() => AtelierOrder, item => item.fittings_order, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'order_id' })
  order: AtelierOrder;

  @ManyToOne(() => Employee, item => item.fittings_employee, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;

}
