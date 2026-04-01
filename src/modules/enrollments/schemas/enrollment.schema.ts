import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ _id: false })
export class EnrollmentProgress {
  @Prop({ type: [String], default: [] })
  completedVideoIds: string[];

  @Prop({ type: String })
  lastWatchedVideoId?: string;

  @Prop({ type: Date })
  lastWatchedAt?: Date;

  @Prop({ default: 0, type: Number })
  percentComplete: number;
}

export const EnrollmentProgressSchema = SchemaFactory.createForClass(EnrollmentProgress);

@Schema({ timestamps: true })
export class Enrollment extends Document {
  @Prop({ required: true, type: String, index: true })
  userId: string; // Clerk user ID

  @Prop({ required: true, type: String, index: true })
  courseId: string; // Course ID (string)

  @Prop({ type: String })
  paymentId?: string;

  @Prop({ type: String, enum: ['active', 'expired', 'revoked'], default: 'active' })
  status: string;

  @Prop({ default: () => new Date(), type: Date })
  enrolledAt: Date;

  @Prop({ type: Date })
  expiresAt?: Date;

  @Prop({ type: EnrollmentProgressSchema, default: {} })
  progress: EnrollmentProgress;

  createdAt: Date;
  updatedAt: Date;
}

export const EnrollmentSchema = SchemaFactory.createForClass(Enrollment);
EnrollmentSchema.index({ userId: 1, courseId: 1 }, { unique: true });
