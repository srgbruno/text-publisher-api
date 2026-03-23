import { Inject, Injectable } from '@nestjs/common';
import { POST_REPOSITORY_TOKEN } from '../../posts.constants';
import { PostRepository } from '../../domain/repositories/post-repository.interface';
import { PostNotFoundError } from '../errors/post-not-found.error';
import { PostInvalidStatusTransitionError } from '../errors/post-invalid-status-transition.error';

export type DeletePostInput = {
  postId: string;
  authorId: string;
};

@Injectable()
export class DeletePostUseCase {
  constructor(
    @Inject(POST_REPOSITORY_TOKEN) private readonly postRepository: PostRepository,
  ) {}

  async execute(input: DeletePostInput): Promise<void> {
    const post = await this.postRepository.findByIdAndAuthorId(input.postId, input.authorId);

    if (!post) throw new PostNotFoundError(input.postId);
    if (post.status !== 'ARCHIVED') throw new PostInvalidStatusTransitionError(post.status, 'DELETED');

    await this.postRepository.delete(post.id);
  }
}
