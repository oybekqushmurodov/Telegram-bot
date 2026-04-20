import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('bots')
export class Bot {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  user_id: string;

  @Column({ nullable: true })
  username: string;

  @Column({ nullable: true })
  first_name: string;

  @Column({ nullable: true })
  phone_number: string;

  @Column({ default: 'new' })
  status: string;
}