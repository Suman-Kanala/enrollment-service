import { registerAs } from '@nestjs/config';
export default registerAs('services', () => ({
  userServiceUrl: process.env.USER_SERVICE_URL || 'http://user-service:3002',
  courseServiceUrl: process.env.COURSE_SERVICE_URL || 'http://course-service:3003',
}));
