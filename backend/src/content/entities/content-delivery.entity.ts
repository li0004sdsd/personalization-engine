import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Rule } from '../../rules/entities/rule.entity';

@Entity('content_deliveries')
export class ContentDelivery {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ nullable: true })
  ruleId: number;

  @ManyToOne(() => Rule, { nullable: true })
  @JoinColumn({ name: 'ruleId' })
  rule: Rule;

  @Column({ nullable: true })
  variantId: string;

  @Column({ default: false })
  isControl: boolean;

  @Column({ type: 'text' })
  content: string;

  @Column({ nullable: true })
  offer: string;

  @CreateDateColumn()
  deliveredAt: Date;

  @Column({ default: false })
  clicked: boolean;

  @Column({ default: false })
  converted: boolean;
}
