import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export interface RuleCondition {
  attribute: string;
  operator: 'eq' | 'gt' | 'lt' | 'gte' | 'lte' | 'contains' | 'in';
  value: any;
}

export interface RuleVariant {
  id: string;
  name: string;
  content: string;
  offer: string;
  weight: number;
}

@Entity('rules')
export class Rule {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ type: 'simple-json' })
  conditions: RuleCondition[];

  @Column({ default: 'AND' })
  conditionLogic: string;

  @Column({ type: 'simple-json' })
  variants: RuleVariant[];

  @Column({ default: false })
  controlGroup: boolean;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: 0 })
  priority: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
