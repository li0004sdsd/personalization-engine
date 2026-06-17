import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rule, RuleCondition } from './entities/rule.entity';
import { CreateRuleDto } from './dto/create-rule.dto';

@Injectable()
export class RulesService {
  constructor(
    @InjectRepository(Rule)
    private rulesRepo: Repository<Rule>,
  ) {}

  async findAll() {
    return this.rulesRepo.find({ order: { priority: 'DESC' } });
  }

  async findOne(id: number) {
    const rule = await this.rulesRepo.findOne({ where: { id } });
    if (!rule) throw new NotFoundException('Rule not found');
    return rule;
  }

  async create(dto: CreateRuleDto) {
    const rule = this.rulesRepo.create(dto as any);
    return this.rulesRepo.save(rule);
  }

  async update(id: number, dto: Partial<CreateRuleDto>) {
    await this.findOne(id);
    await this.rulesRepo.update(id, dto as any);
    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.rulesRepo.delete(id);
    return { success: true };
  }

  evaluateCondition(condition: RuleCondition, user: any): boolean {
    const val = this.resolveAttribute(condition.attribute, user);
    switch (condition.operator) {
      case 'eq': return val == condition.value;
      case 'gt': return Number(val) > Number(condition.value);
      case 'lt': return Number(val) < Number(condition.value);
      case 'gte': return Number(val) >= Number(condition.value);
      case 'lte': return Number(val) <= Number(condition.value);
      case 'contains':
        if (Array.isArray(val)) return val.includes(condition.value);
        return String(val).includes(String(condition.value));
      case 'in':
        if (Array.isArray(condition.value)) return condition.value.includes(val);
        return false;
      default: return false;
    }
  }

  private resolveAttribute(attr: string, user: any): any {
    const parts = attr.split('.');
    let val = user;
    for (const part of parts) {
      if (val == null) return null;
      val = val[part];
    }
    return val;
  }

  evaluateRule(rule: Rule, user: any): boolean {
    if (!rule.isActive) return false;
    if (rule.conditionLogic === 'AND') {
      return rule.conditions.every(c => this.evaluateCondition(c, user));
    }
    return rule.conditions.some(c => this.evaluateCondition(c, user));
  }

  selectVariant(rule: Rule): any {
    const totalWeight = rule.variants.reduce((sum, v) => sum + v.weight, 0);
    let rand = Math.random() * totalWeight;
    for (const variant of rule.variants) {
      rand -= variant.weight;
      if (rand <= 0) return variant;
    }
    return rule.variants[0];
  }

  async getActiveRules() {
    return this.rulesRepo.find({ where: { isActive: true }, order: { priority: 'DESC' } });
  }
}
