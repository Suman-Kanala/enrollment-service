import { Injectable, Logger, NotImplementedException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { Enrollment } from './schemas/enrollment.schema.js';
import { UpdateProgressDto } from './dto/update-progress.dto.js';

// TODO: Inject AWS DB repository (DynamoDB / RDS) when AWS DB is configured
@Injectable()
export class EnrollmentsService {
  private readonly logger = new Logger(EnrollmentsService.name);

  constructor(
    private httpService: HttpService,
    private configService: ConfigService,
  ) {}

  private get courseServiceUrl() { return this.configService.get('services.courseServiceUrl'); }

  private async getCourseVideos(courseId: string): Promise<any[]> {
    try {
      const res = await firstValueFrom(this.httpService.get(`${this.courseServiceUrl}/api/videos/internal/course/${courseId}`));
      return res.data || [];
    } catch {
      return [];
    }
  }

  async createEnrollment(userId: string, courseId: string, paymentId?: string): Promise<Enrollment> {
    throw new NotImplementedException('DB not configured — wire AWS DB adapter');
  }

  async getMyEnrollments(userId: string, page = 1, limit = 50): Promise<any> {
    throw new NotImplementedException('DB not configured — wire AWS DB adapter');
  }

  async checkEnrollment(userId: string, courseId: string): Promise<any> {
    throw new NotImplementedException('DB not configured — wire AWS DB adapter');
  }

  async updateProgress(userId: string, dto: UpdateProgressDto): Promise<any> {
    throw new NotImplementedException('DB not configured — wire AWS DB adapter');
  }
}
