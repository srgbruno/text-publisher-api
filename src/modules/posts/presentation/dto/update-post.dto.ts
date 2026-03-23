import { IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdatePostDto {
  @ApiProperty({ example: 'Updated content.' })
  @IsString()
  @IsNotEmpty()
  content!: string;
}
