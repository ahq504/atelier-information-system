import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';
import { Appointment } from './Appointment';
import { AtelierOrder } from './AtelierOrder';

@Entity('client')
export class Client {
  @PrimaryGeneratedColumn()
  client_id: number;

  @Column({ type: 'varchar', length: 100 })
  client_name: string;

  @Column({ type: 'varchar', length: 20, unique: true })
  client_phone: string;

  @Column({ type: 'varchar', length: 100, unique: true, nullable: true })
  client_email: string;

  @OneToMany(() => AtelierOrder, item => item.client)
  orders_client: AtelierOrder[];

  @OneToMany(() => Appointment, item => item.client)
  appointments_client: Appointment[];

}
