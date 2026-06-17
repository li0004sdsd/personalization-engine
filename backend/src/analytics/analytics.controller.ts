import { Controller, Get, UseGuards } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('analytics')
@UseGuards(JwtAuthGuard)
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  @Get('overview')
  getOverview() {
    return this.analyticsService.getOverview();
  }

  @Get('rules')
  getRuleStats() {
    return this.analyticsService.getRuleStats();
  }

  @Get('variants')
  getVariantStats() {
    return this.analyticsService.getVariantStats();
  }

  @Get('timeseries')
  getTimeSeries() {
    return this.analyticsService.getTimeSeries();
  }
}
