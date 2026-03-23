import { Inject, Injectable } from '@nestjs/common';
import { POST_REPOSITORY_TOKEN } from '../../posts.constants';
import { PostRepository } from '../../domain/repositories/post-repository.interface';
import { PaginatedResult, PaginationParams } from '../../../../common/interfaces/pagination.interface';
import { Post } from '../../domain/entities/post';

@Injectable()
export class ListPublishedPostsUseCase {
  constructor(
    @Inject(POST_REPOSITORY_TOKEN) private readonly postRepository: PostRepository,
  ) {}

  async execute(pagination: PaginationParams): Promise<PaginatedResult<Post>> {
    return this.postRepository.findPublished(pagination);
  }
}
