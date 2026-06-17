import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { RulesModule } from './rules/rules.module';
import { ContentModule } from './content/content.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { User } from './users/entities/user.entity';
import { Rule } from './rules/entities/rule.entity';
import { ContentDelivery } from './content/entities/content-delivery.entity';
import { AnalyticsEvent } from './content/entities/analytics-event.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: 'personalization.sqlite',
      entities: [User, Rule, ContentDelivery, AnalyticsEvent],
      synchronize: true,
    }),
    AuthModule,
    UsersModule,
    RulesModule,
    ContentModule,
    AnalyticsModule,
  ],
})
export class AppModule {}
