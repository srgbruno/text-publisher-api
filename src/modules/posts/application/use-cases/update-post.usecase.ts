import { Inject, Injectable } from '@nestjs/common';
import { POST_REPOSITORY_TOKEN } from '../../posts.constants';
import { PostRepository } from '../../domain/repositories/post-repository.interface';
import { Post } from '../../domain/entities/post';
import { PostNotFoundError } from '../errors/post-not-found.error';
import { PostInvalidStatusTransitionError } from '../errors/post-invalid-status-transition.error';

export type UpdatePostInput = {
  postId: string;
  authorId: string;
  content: string;
};

@Injectable()
export class UpdatePostUseCase {
  constructor(
    @Inject(POST_REPOSITORY_TOKEN) private readonly postRepository: PostRepository,
  ) {}

  async execute(input: UpdatePostInput): Promise<Post> {
    const post = await this.postRepository.findByIdAndAuthorId(input.postId, input.authorId);

    if (!post) throw new PostNotFoundError(input.postId);
    if (post.status === 'ARCHIVED') throw new PostInvalidStatusTransitionError(post.status, 'UPDATED');

    return this.postRepository.update(post.id, { content: input.content });
  }
}
