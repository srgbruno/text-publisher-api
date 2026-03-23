import { Inject, Injectable } from '@nestjs/common';
import { POST_REPOSITORY_TOKEN } from '../../posts.constants';
import { PostRepository } from '../../domain/repositories/post-repository.interface';
import { PaginatedResult, PaginationParams } from '../../../../common/interfaces/pagination.interface';
import { Post } from '../../domain/entities/post';

export type ListUserPostsInput = {
  authorId: string;
} & PaginationParams;

@Injectable()
export class ListUserPostsUseCase {
  constructor(
    @Inject(POST_REPOSITORY_TOKEN) private readonly postRepository: PostRepository,
  ) {}

  async execute(input: ListUserPostsInput): Promise<PaginatedResult<Post>> {
    return this.postRepository.findByAuthorId(input.authorId, {
      page: input.page,
      limit: input.limit,
    });
  }
}
