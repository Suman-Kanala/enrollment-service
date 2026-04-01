import { Injectable, Logger, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Worker } from 'bullmq';
import { RedisService } from '../redis/redis.service.js';
import { EnrollmentsService } from '../modules/enrollments/enrollments.service.js';

@Injectable()
export class PaymentEventConsumer {
  private readonly logger = new Logger(PaymentEventConsumer.name);
  private worker: Worker | null = null;

  constructor(
    @Inject(ConfigService) private configService: ConfigService,
    @Inject(RedisService) private redisService: RedisService,
    @Inject(EnrollmentsService) private enrollmentsService: EnrollmentsService,
  ) {}

  startWorker(): void {
    const redisUrl = this.configService.get('redis.url');
    if (!redisUrl) {
      this.logger.warn('REDIS_URL not configured — payment event consumer disabled');
      return;
    }

    try {
      const connection = this.redisService.createConnection({ maxRetriesPerRequest: null });
      const prefix = this.configService.get('redis.bullmqPrefix') || 'saanvi';

      this.worker = new Worker('payment-events', async (job) => {
        if (job.name === 'payment.verified') {
          const { userId, courseId, paymentId } = job.data;
          this.logger.log(`Processing payment.verified: userId=${userId} courseId=${courseId}`);
          await this.enrollmentsService.createEnrollment(userId, courseId, paymentId);
        }
      }, { connection, prefix, concurrency: 2 });

      this.worker.on('completed', (job) => this.logger.log(`Job ${job.id} (${job.name}) completed`));
      this.worker.on('failed', (job, err) => this.logger.error(`Job ${job?.id} (${job?.name}) failed: ${err.message}`));
      this.logger.log('Payment event consumer started');
    } catch (error) {
      this.logger.error('Failed to start payment event consumer:', error.message);
    }
  }

  async onApplicationShutdown() {
    await this.worker?.close();
  }
}
