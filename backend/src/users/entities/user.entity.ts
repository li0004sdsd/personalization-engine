import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  age: number;

  @Column({ nullable: true })
  gender: string;

  @Column({ type: 'simple-json', nullable: true })
  interests: string[];

  @Column({ type: 'simple-json', nullable: true })
  purchaseHistory: Array<{
    productId: string;
    category: string;
    amount: number;
    date: string;
  }>;

  @Column({ type: 'simple-json', nullable: true })
  browsingCategories: string[];

  @Column({ nullable: true })
  segment: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
