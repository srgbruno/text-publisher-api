import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { PostStatus } from "../../domain/entities/post";
import { Post } from "../../domain/entities/post";
import { PaginatedResult } from "../../../../common/interfaces/pagination.interface";

export class PostAuthorResponseDto {
  @ApiProperty({ example: "a1b2c3d4-e5f6-7890-abcd-ef1234567890" })
  id!: string;

  @ApiProperty({ example: "john.doe@example.com" })
  email!: string;

  @ApiPropertyOptional({ example: "John Doe" })
  displayName!: string | null;
}

export class PostResponseDto {
  @ApiProperty({ example: "a1b2c3d4-e5f6-7890-abcd-ef1234567890" })
  id!: string;

  @ApiProperty({ example: "a1b2c3d4-e5f6-7890-abcd-ef1234567890" })
  authorId!: string;

  @ApiProperty({ example: "This is the body of my post." })
  content!: string;

  @ApiProperty({ enum: ["DRAFT", "PUBLISHED", "ARCHIVED"], example: "DRAFT" })
  status!: PostStatus;

  @ApiProperty({ example: "2024-01-01T00:00:00.000Z" })
  createdAt!: Date;

  @ApiProperty({ example: "2024-01-01T00:00:00.000Z" })
  updatedAt!: Date;

  @ApiProperty({ example: null, nullable: true })
  publishedAt!: Date | null;

  @ApiPropertyOptional({ type: PostAuthorResponseDto })
  author?: PostAuthorResponseDto;

  static from(post: Post): PostResponseDto {
    const dto = new PostResponseDto();
    dto.id = post.id;
    dto.authorId = post.authorId;
    dto.content = post.content;
    dto.status = post.status;
    dto.createdAt = post.createdAt;
    dto.updatedAt = post.updatedAt;
    dto.publishedAt = post.publishedAt;
    dto.author = post.author ?? undefined;
    return dto;
  }
}

export class PaginatedPostsResponseDto {
  @ApiProperty({ type: [PostResponseDto] })
  data!: PostResponseDto[];

  @ApiProperty({ example: 42 })
  total!: number;

  @ApiProperty({ example: 1 })
  page!: number;

  @ApiProperty({ example: 20 })
  limit!: number;

  static from(result: PaginatedResult<Post>): PaginatedPostsResponseDto {
    const dto = new PaginatedPostsResponseDto();
    dto.data = result.data.map(PostResponseDto.from);
    dto.total = result.total;
    dto.page = result.page;
    dto.limit = result.limit;
    return dto;
  }
}
