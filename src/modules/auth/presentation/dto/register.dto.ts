import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({
    description: 'User email address',
    example: 'john.doe@example.com',
  })
  @IsEmail()
  email!: string;

  @ApiProperty({
    description: 'Account password (min 8 characters)',
    example: 'my-strong-password',
    minLength: 8,
  })
  @IsString()
  @MinLength(8)
  password!: string;
}

