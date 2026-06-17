import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ContentController } from './content.controller';
import { ContentService } from './content.service';
import { ContentDelivery } from './entities/content-delivery.entity';
import { AnalyticsEvent } from './entities/analytics-event.entity';
import { RulesModule } from '../rules/rules.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ContentDelivery, AnalyticsEvent]),
    RulesModule,
    UsersModule,
  ],
  controllers: [ContentController],
  providers: [ContentService],
  exports: [ContentService],
})
export class ContentModule {}
