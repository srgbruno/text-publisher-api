import { PostStatus } from '../../domain/entities/post';

export class PostInvalidStatusTransitionError extends Error {
  constructor(current: PostStatus, attempted: string) {
    super(`Cannot transition post from ${current} to ${attempted}`);
  }
}
