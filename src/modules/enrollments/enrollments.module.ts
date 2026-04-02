import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { Enrollment } from './schemas/enrollment.schema.js';
import { EnrollmentsController } from './enrollments.controller.js';
import { EnrollmentsService } from './enrollments.service.js';

@Module({
  imports: [HttpModule],
  controllers: [EnrollmentsController],
  providers: [EnrollmentsService],
  exports: [EnrollmentsService],
})
export class EnrollmentsModule {}
