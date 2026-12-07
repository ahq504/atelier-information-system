import { Entity, Column, PrimaryGeneratedColumn, Check, OneToMany } from 'typeorm';
import { AtelierOrder } from './AtelierOrder';
import { Fitting } from './Fitting';

@Entity('employee')
@Check("\"salary\" >= 0")
@Check("\"employee_position\" IN ('адміністратор','менеджер','майстер')")
export class Employee {
  @PrimaryGeneratedColumn()
  employee_id: number;

  @Column({ type: 'varchar', length: 100 })
  employee_name: string;

  @Column({ type: 'varchar', length: 50 })
  employee_position: string;

  @Column({ type: 'varchar', length: 20, unique: true })
  employee_phone: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  salary: number;

  @OneToMany(() => AtelierOrder, item => item.employee)
  orders_employee: AtelierOrder[];

  @OneToMany(() => Fitting, item => item.employee)
  fittings_employee: Fitting[];

}
