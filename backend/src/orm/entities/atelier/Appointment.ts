import { Entity, Column, PrimaryGeneratedColumn, Check, ManyToOne, JoinColumn } from 'typeorm';
import { Client } from './Client';

@Entity('appointment')
@Check("\"appointment_status\" IN ('заплановано','підтверджено','завершено','скасовано')")
export class Appointment {
  @PrimaryGeneratedColumn()
  appointment_id: number;

  @Column({ type: 'integer' })
  client_id: number;

  @Column({ type: 'date' })
  appointment_date: string;

  @Column({ type: 'time' })
  appointment_time: string;

  @Column({ type: 'varchar', length: 20, default: 'заплановано' })
  appointment_status: string;

  @Column({ type: 'text', nullable: true })
  appointment_comments: string;

  @ManyToOne(() => Client, item => item.appointments_client, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'client_id' })
  client: Client;

}
