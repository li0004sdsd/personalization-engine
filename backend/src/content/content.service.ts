import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ContentDelivery } from './entities/content-delivery.entity';
import { AnalyticsEvent } from './entities/analytics-event.entity';
import { RulesService } from '../rules/rules.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class ContentService {
  constructor(
    @InjectRepository(ContentDelivery)
    private deliveryRepo: Repository<ContentDelivery>,
    @InjectRepository(AnalyticsEvent)
    private eventsRepo: Repository<AnalyticsEvent>,
    private rulesService: RulesService,
    private usersService: UsersService,
  ) {}

  async deliver(userId: number) {
    const user = await this.usersService.findById(userId);
    if (!user) return { content: 'Welcome!', offer: null, ruleId: null, variantId: null, isControl: false };

    const rules = await this.rulesService.getActiveRules();
    let matchedRule = null;
    for (const rule of rules) {
      if (this.rulesService.evaluateRule(rule, user)) {
        matchedRule = rule;
        break;
      }
    }

    if (!matchedRule) {
      const delivery = this.deliveryRepo.create({ userId, content: 'Welcome! Check out our latest offers.', offer: null, isControl: true });
      await this.deliveryRepo.save(delivery);
      await this.eventsRepo.save(this.eventsRepo.create({ userId, eventType: 'deliver', metadata: { control: true } }));
      return { content: delivery.content, offer: null, ruleId: null, variantId: null, isControl: true, deliveryId: delivery.id };
    }

    const isControl = matchedRule.controlGroup;
    let variant = null;
    let content = 'Welcome! Check out our latest offers.';
    let offer = null;

    if (!isControl) {
      variant = this.rulesService.selectVariant(matchedRule);
      content = variant.content;
      offer = variant.offer;
    }

    const delivery = this.deliveryRepo.create({
      userId,
      ruleId: matchedRule.id,
      variantId: variant?.id || null,
      isControl,
      content,
      offer,
    });
    await this.deliveryRepo.save(delivery);
    await this.eventsRepo.save(this.eventsRepo.create({ userId, ruleId: matchedRule.id, variantId: variant?.id || null, eventType: 'deliver', metadata: {} }));

    return { content, offer, ruleId: matchedRule.id, variantId: variant?.id || null, isControl, deliveryId: delivery.id };
  }

  async recordClick(deliveryId: number, userId: number) {
    const delivery = await this.deliveryRepo.findOne({ where: { id: deliveryId } });
    if (delivery) {
      delivery.clicked = true;
      await this.deliveryRepo.save(delivery);
      await this.eventsRepo.save(this.eventsRepo.create({ userId, ruleId: delivery.ruleId, variantId: delivery.variantId, eventType: 'click', metadata: {} }));
    }
    return { success: true };
  }

  async recordConversion(deliveryId: number, userId: number) {
    const delivery = await this.deliveryRepo.findOne({ where: { id: deliveryId } });
    if (delivery) {
      delivery.converted = true;
      await this.deliveryRepo.save(delivery);
      await this.eventsRepo.save(this.eventsRepo.create({ userId, ruleId: delivery.ruleId, variantId: delivery.variantId, eventType: 'convert', metadata: {} }));
    }
    return { success: true };
  }

  async getDeliveries(userId: number) {
    return this.deliveryRepo.find({ where: { userId }, order: { deliveredAt: 'DESC' }, take: 50 });
  }
}
