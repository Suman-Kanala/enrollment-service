import { Controller, Get, Post, Param, Query, Body, UseGuards, BadRequestException, Inject } from '@nestjs/common';
import { ClerkAuthGuard } from '../../common/guards/clerk-auth.guard.js';
import { AuthId } from '../../common/decorators/auth-id.decorator.js';
import { EnrollmentsService } from './enrollments.service.js';
import { UpdateProgressDto } from './dto/update-progress.dto.js';

@Controller('enrollments')
export class EnrollmentsController {
  constructor(@Inject(EnrollmentsService) private enrollmentsService: EnrollmentsService) {}

  @Get('my')
  @UseGuards(ClerkAuthGuard)
  async getMyEnrollments(@AuthId() userId: string, @Query('page') page = '1', @Query('limit') limit = '50') {
    if (!userId) throw new BadRequestException('Not authenticated');
    return this.enrollmentsService.getMyEnrollments(userId, parseInt(page), parseInt(limit));
  }

  @Get('check/:courseId')
  @UseGuards(ClerkAuthGuard)
  async checkEnrollment(@AuthId() userId: string, @Param('courseId') courseId: string) {
    if (!userId) throw new BadRequestException('Not authenticated');
    return this.enrollmentsService.checkEnrollment(userId, courseId);
  }

  @Post('progress')
  @UseGuards(ClerkAuthGuard)
  async updateProgress(@AuthId() userId: string, @Body() dto: UpdateProgressDto) {
    if (!userId) throw new BadRequestException('Not authenticated');
    return this.enrollmentsService.updateProgress(userId, dto);
  }
}
