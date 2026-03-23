import { Post, PostStatus } from '../entities/post';
import { PaginatedResult, PaginationParams } from '../../../../common/interfaces/pagination.interface';

export interface PostRepository {
  create(params: {
    authorId: string;
    content: string;
    status: PostStatus;
    publishedAt?: Date;
  }): Promise<Post>;

  findById(id: string): Promise<Post | null>;
  findByIdAndAuthorId(id: string, authorId: string): Promise<Post | null>;

  findByAuthorId(authorId: string, pagination: PaginationParams): Promise<PaginatedResult<Post>>;
  findPublished(pagination: PaginationParams): Promise<PaginatedResult<Post>>;

  update(
    id: string,
    params: Partial<{ content: string; status: PostStatus; publishedAt: Date | null }>,
  ): Promise<Post>;

  delete(id: string): Promise<void>;
}
