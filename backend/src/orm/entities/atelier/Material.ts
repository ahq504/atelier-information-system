import { Entity, Column, PrimaryGeneratedColumn, Check, OneToMany } from 'typeorm';
import { OrderMaterial } from './OrderMaterial';

@Entity('material')
@Check("\"material_price\" >= 0")
@Check("\"stock\" >= 0")
export class Material {
  @PrimaryGeneratedColumn()
  material_id: number;

  @Column({ type: 'varchar', length: 100 })
  material_name: string;

  @Column({ type: 'varchar', length: 50 })
  material_type: string;

  @Column({ type: 'varchar', length: 20 })
  material_unit: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  material_price: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  stock: number;

  @OneToMany(() => OrderMaterial, item => item.material)
  order_materials_material: OrderMaterial[];

}
