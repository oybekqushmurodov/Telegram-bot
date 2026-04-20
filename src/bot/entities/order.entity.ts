import { Column, CreateDateColumn, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn, JoinColumn } from 'typeorm';
import { Bot } from './bot.entity';
import { OrderItem } from './order-item.entity';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  user_id: string;

  @Column({ default: 'confirmed' })
  status: string;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  total_price: number;

  @Column({ nullable: true })
  latitude: string;

  @Column({ nullable: true })
  longitude: string;

  @CreateDateColumn()
  created_at: Date;

  @ManyToOne(() => Bot)
  @JoinColumn({ name: 'user_id', referencedColumnName: 'user_id' })
  bot: Bot;

  @OneToMany(() => OrderItem, (item) => item.order)
  items: OrderItem[];
}