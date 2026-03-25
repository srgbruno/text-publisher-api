export type PostStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export interface PostAuthor {
  id: string;
  email: string;
  displayName: string | null;
}

export class Post {
  constructor(
    public readonly id: string,
    public readonly authorId: string,
    public readonly content: string,
    public readonly status: PostStatus,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
    public readonly publishedAt: Date | null,
    public readonly author?: PostAuthor,
  ) {}
}
