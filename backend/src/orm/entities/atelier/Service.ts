import { Entity, Column, PrimaryGeneratedColumn, Check, OneToMany } from 'typeorm';
import { AtelierOrder } from './AtelierOrder';

@Entity('service')
@Check("\"service_price\" >= 0")
@Check("\"service_type\" IN ('пошив','ремонт','інше')")
export class Service {
  @PrimaryGeneratedColumn()
  service_id: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  service_name: string;

  @Column({ type: 'text', nullable: true })
  service_description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  service_price: number;

  @Column({ type: 'varchar', length: 20 })
  service_type: string;

  @OneToMany(() => AtelierOrder, item => item.service)
  orders_service: AtelierOrder[];

}
