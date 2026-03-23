export class PostNotFoundError extends Error {
  constructor(id: string) {
    super(`Post not found: ${id}`);
  }
}
