import { IsString, IsNotEmpty, IsBoolean } from 'class-validator';

export class UpdateProgressDto {
  @IsString()
  @IsNotEmpty()
  courseId: string;

  @IsString()
  @IsNotEmpty()
  videoId: string;

  @IsBoolean()
  completed: boolean;
}
