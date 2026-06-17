import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AnalyticsEvent } from '../content/entities/analytics-event.entity';
import { ContentDelivery } from '../content/entities/content-delivery.entity';
import { Rule } from '../rules/entities/rule.entity';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(AnalyticsEvent)
    private eventsRepo: Repository<AnalyticsEvent>,
    @InjectRepository(ContentDelivery)
    private deliveryRepo: Repository<ContentDelivery>,
    @InjectRepository(Rule)
    private rulesRepo: Repository<Rule>,
  ) {}

  async getOverview() {
    const totalDeliveries = await this.deliveryRepo.count();
    const totalClicks = await this.deliveryRepo.count({ where: { clicked: true } });
    const totalConversions = await this.deliveryRepo.count({ where: { converted: true } });
    const controlDeliveries = await this.deliveryRepo.count({ where: { isControl: true } });
    const variantDeliveries = totalDeliveries - controlDeliveries;

    const controlClicks = await this.deliveryRepo.count({ where: { isControl: true, clicked: true } });
    const variantClicks = totalClicks - controlClicks;
    const controlConversions = await this.deliveryRepo.count({ where: { isControl: true, converted: true } });
    const variantConversions = totalConversions - controlConversions;

    const controlCTR = controlDeliveries > 0 ? controlClicks / controlDeliveries : 0;
    const variantCTR = variantDeliveries > 0 ? variantClicks / variantDeliveries : 0;
    const controlCVR = controlDeliveries > 0 ? controlConversions / controlDeliveries : 0;
    const variantCVR = variantDeliveries > 0 ? variantConversions / variantDeliveries : 0;
    const ctrLift = controlCTR > 0 ? ((variantCTR - controlCTR) / controlCTR) * 100 : 0;
    const cvrLift = controlCVR > 0 ? ((variantCVR - controlCVR) / controlCVR) * 100 : 0;

    return {
      totalDeliveries,
      totalClicks,
      totalConversions,
      overallCTR: totalDeliveries > 0 ? totalClicks / totalDeliveries : 0,
      overallCVR: totalDeliveries > 0 ? totalConversions / totalDeliveries : 0,
      control: { deliveries: controlDeliveries, clicks: controlClicks, conversions: controlConversions, ctr: controlCTR, cvr: controlCVR },
      variant: { deliveries: variantDeliveries, clicks: variantClicks, conversions: variantConversions, ctr: variantCTR, cvr: variantCVR },
      lift: { ctr: ctrLift, cvr: cvrLift },
    };
  }

  async getRuleStats() {
    const rules = await this.rulesRepo.find();
    const stats = await Promise.all(rules.map(async (rule) => {
      const deliveries = await this.deliveryRepo.count({ where: { ruleId: rule.id } });
      const clicks = await this.deliveryRepo.count({ where: { ruleId: rule.id, clicked: true } });
      const conversions = await this.deliveryRepo.count({ where: { ruleId: rule.id, converted: true } });
      const totalDeliveries = await this.deliveryRepo.count();
      return {
        ruleId: rule.id,
        ruleName: rule.name,
        deliveries,
        clicks,
        conversions,
        hitRate: totalDeliveries > 0 ? deliveries / totalDeliveries : 0,
        ctr: deliveries > 0 ? clicks / deliveries : 0,
        cvr: deliveries > 0 ? conversions / deliveries : 0,
      };
    }));
    return stats;
  }

  async getVariantStats() {
    const deliveries = await this.deliveryRepo.find();
    const variantMap: Record<string, { variantId: string; ruleId: number; deliveries: number; clicks: number; conversions: number }> = {};
    for (const d of deliveries) {
      const key = `${d.ruleId}-${d.variantId || 'control'}`;
      if (!variantMap[key]) {
        variantMap[key] = { variantId: d.variantId || 'control', ruleId: d.ruleId, deliveries: 0, clicks: 0, conversions: 0 };
      }
      variantMap[key].deliveries++;
      if (d.clicked) variantMap[key].clicks++;
      if (d.converted) variantMap[key].conversions++;
    }
    return Object.values(variantMap).map(v => ({
      ...v,
      ctr: v.deliveries > 0 ? v.clicks / v.deliveries : 0,
      cvr: v.deliveries > 0 ? v.conversions / v.deliveries : 0,
    }));
  }

  async getTimeSeries() {
    const events = await this.eventsRepo.find({ order: { createdAt: 'ASC' } });
    const byDay: Record<string, { date: string; deliveries: number; clicks: number; conversions: number }> = {};
    for (const e of events) {
      const day = e.createdAt.toISOString().split('T')[0];
      if (!byDay[day]) byDay[day] = { date: day, deliveries: 0, clicks: 0, conversions: 0 };
      if (e.eventType === 'deliver') byDay[day].deliveries++;
      if (e.eventType === 'click') byDay[day].clicks++;
      if (e.eventType === 'convert') byDay[day].conversions++;
    }
    return Object.values(byDay);
  }
}
