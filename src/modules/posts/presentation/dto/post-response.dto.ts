import { PostStatus } from '../../domain/entities/post';
import { Post } from '../../domain/entities/post';
import { PaginatedResult } from '../../../../common/interfaces/pagination.interface';

export class PostResponseDto {
  id!: string;
  authorId!: string;
  content!: string;
  status!: PostStatus;
  createdAt!: Date;
  updatedAt!: Date;
  publishedAt!: Date | null;

  static from(post: Post): PostResponseDto {
    const dto = new PostResponseDto();
    dto.id = post.id;
    dto.authorId = post.authorId;
    dto.content = post.content;
    dto.status = post.status;
    dto.createdAt = post.createdAt;
    dto.updatedAt = post.updatedAt;
    dto.publishedAt = post.publishedAt;
    return dto;
  }
}

export class PaginatedPostsResponseDto {
  data!: PostResponseDto[];
  total!: number;
  page!: number;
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
