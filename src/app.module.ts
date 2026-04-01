import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import appConfig from './config/app.config.js';
import authConfig from './config/auth.config.js';
import redisConfig from './config/redis.config.js';
import databaseConfig from './config/database.config.js';
import servicesConfig from './config/services.config.js';
import { DatabaseModule } from './database/database.module.js';
import { RedisModule } from './redis/redis.module.js';
import { EnrollmentsModule } from './modules/enrollments/enrollments.module.js';
import { PaymentEventConsumer } from './consumers/payment-event.consumer.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, authConfig, redisConfig, databaseConfig, servicesConfig],
      envFilePath: ['.env', '../../.env'],
    }),
    DatabaseModule,
    RedisModule,
    EnrollmentsModule,
  ],
  providers: [PaymentEventConsumer],
})
export class AppModule {}
