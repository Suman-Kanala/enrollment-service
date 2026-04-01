import { Injectable, NotFoundException, BadRequestException, Logger, Inject } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { Enrollment } from './schemas/enrollment.schema.js';
import { UpdateProgressDto } from './dto/update-progress.dto.js';

@Injectable()
export class EnrollmentsService {
  private readonly logger = new Logger(EnrollmentsService.name);

  constructor(
    @InjectModel(Enrollment.name) private enrollmentModel: Model<Enrollment>,
    @Inject(HttpService) private httpService: HttpService,
    @Inject(ConfigService) private configService: ConfigService,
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
    const enrollment = await this.enrollmentModel.findOneAndUpdate(
      { userId, courseId },
      { userId, courseId, paymentId, status: 'active', enrolledAt: new Date(), 'progress.percentComplete': 0 },
      { upsert: true, new: true },
    );
    this.logger.log(`Enrollment created/updated: userId=${userId} courseId=${courseId}`);
    return enrollment;
  }

  async getMyEnrollments(userId: string, page = 1, limit = 50): Promise<any> {
    const skip = (page - 1) * limit;
    const [enrollments, total] = await Promise.all([
      this.enrollmentModel.find({ userId, status: 'active' }).sort({ enrolledAt: -1 }).skip(skip).limit(limit),
      this.enrollmentModel.countDocuments({ userId, status: 'active' }),
    ]);
    return { enrollments: enrollments.map((e) => e.toObject()), total, page, pages: Math.ceil(total / limit) };
  }

  async checkEnrollment(userId: string, courseId: string): Promise<any> {
    const enrollment = await this.enrollmentModel.findOne({ userId, courseId });
    return { enrolled: !!enrollment && enrollment.status === 'active', enrollment: enrollment?.toObject() || null };
  }

  async updateProgress(userId: string, dto: UpdateProgressDto): Promise<any> {
    const enrollment = await this.enrollmentModel.findOne({ userId, courseId: dto.courseId });
    if (!enrollment) throw new NotFoundException('Enrollment not found');

    enrollment.progress.lastWatchedVideoId = dto.videoId;
    enrollment.progress.lastWatchedAt = new Date();

    if (dto.completed && !enrollment.progress.completedVideoIds.includes(dto.videoId)) {
      enrollment.progress.completedVideoIds.push(dto.videoId);
    }

    // Recalculate percentage via course-service
    const videos = await this.getCourseVideos(dto.courseId);
    if (videos.length > 0) {
      const validIds = new Set(videos.map((v: any) => v._id?.toString()));
      const valid = enrollment.progress.completedVideoIds.filter((id) => validIds.has(id));
      enrollment.progress.completedVideoIds = valid;
      enrollment.progress.percentComplete = Math.min(100, Math.round((valid.length / videos.length) * 100));
    }

    await enrollment.save();
    this.logger.log(`Progress updated: userId=${userId} courseId=${dto.courseId}`);
    return enrollment.toObject();
  }
}
