// TODO: Replace with AWS DB adapter (e.g. DynamoDB DocumentClient or RDS TypeORM entity)
export interface EnrollmentProgress {
  completedVideoIds: string[];
  lastWatchedVideoId?: string;
  lastWatchedAt?: Date;
  percentComplete: number;
}

export interface Enrollment {
  _id?: string;
  userId: string;
  courseId: string;
  paymentId?: string;
  status: 'active' | 'expired' | 'revoked';
  enrolledAt: Date;
  expiresAt?: Date;
  progress: EnrollmentProgress;
  createdAt?: Date;
  updatedAt?: Date;
}
