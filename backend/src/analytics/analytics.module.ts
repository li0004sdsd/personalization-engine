import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalyticsController } from './analytics.controller';
import { AnalyticsService } from './analytics.service';
import { AnalyticsEvent } from '../content/entities/analytics-event.entity';
import { ContentDelivery } from '../content/entities/content-delivery.entity';
import { Rule } from '../rules/entities/rule.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AnalyticsEvent, ContentDelivery, Rule])],
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
})
export class AnalyticsModule {}
