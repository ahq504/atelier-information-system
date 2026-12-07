import { Entity, Column, PrimaryColumn, Check, ManyToOne, JoinColumn } from 'typeorm';
import { AtelierOrder } from './AtelierOrder';
import { Material } from './Material';

@Entity('order_material')
@Check("\"quantity\" > 0")
@Check("\"unit_price\" >= 0")
export class OrderMaterial {
  @PrimaryColumn({ type: 'integer' })
  order_id: number;

  @PrimaryColumn({ type: 'integer' })
  material_id: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  quantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  unit_price: number;

  @ManyToOne(() => AtelierOrder, item => item.order_materials_order, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'order_id' })
  order: AtelierOrder;

  @ManyToOne(() => Material, item => item.order_materials_material, { nullable: false, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'material_id' })
  material: Material;

}
