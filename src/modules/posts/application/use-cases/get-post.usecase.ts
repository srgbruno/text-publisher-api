import { Inject, Injectable } from '@nestjs/common';
import { POST_REPOSITORY_TOKEN } from '../../posts.constants';
import { PostRepository } from '../../domain/repositories/post-repository.interface';
import { Post } from '../../domain/entities/post';
import { PostNotFoundError } from '../errors/post-not-found.error';

export type GetPostInput = {
  postId: string;
  requesterId?: string;
};

@Injectable()
export class GetPostUseCase {
  constructor(
    @Inject(POST_REPOSITORY_TOKEN) private readonly postRepository: PostRepository,
  ) {}

  async execute(input: GetPostInput): Promise<Post> {
    const post = await this.postRepository.findById(input.postId);

    if (!post) throw new PostNotFoundError(input.postId);

    if (post.status !== 'PUBLISHED' && post.authorId !== input.requesterId) {
      throw new PostNotFoundError(input.postId);
    }

    return post;
  }
}
