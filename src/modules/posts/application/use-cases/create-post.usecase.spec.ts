import { CreatePostUseCase } from './create-post.usecase';
import { Post } from '../../domain/entities/post';

const makePost = (overrides: Partial<Post> = {}): Post =>
  new Post(
    overrides.id ?? 'post-1',
    overrides.authorId ?? 'user-1',
    overrides.content ?? 'Some content',
    overrides.status ?? 'DRAFT',
    overrides.createdAt ?? new Date('2025-01-01T00:00:00.000Z'),
    overrides.updatedAt ?? new Date('2025-01-01T00:00:00.000Z'),
    overrides.publishedAt ?? null,
  );

describe('CreatePostUseCase', () => {
  it('creates a draft post by default', async () => {
    const created = makePost();
    const postRepository = { create: jest.fn().mockResolvedValue(created) };

    const useCase = new CreatePostUseCase(postRepository as any);

    const result = await useCase.execute({
      authorId: 'user-1',
      content: 'Some content',
    });

    expect(postRepository.create).toHaveBeenCalledWith({
      authorId: 'user-1',
      content: 'Some content',
      status: 'DRAFT',
      publishedAt: undefined,
    });
    expect(result.status).toBe('DRAFT');
    expect(result.publishedAt).toBeNull();
  });

  it('creates and immediately publishes when publish flag is true', async () => {
    const publishedAt = new Date('2025-01-01T00:00:00.000Z');
    const created = makePost({ status: 'PUBLISHED', publishedAt });
    const postRepository = { create: jest.fn().mockResolvedValue(created) };

    const useCase = new CreatePostUseCase(postRepository as any);

    const result = await useCase.execute({
      authorId: 'user-1',
      content: 'Some content',
      publish: true,
    });

    const call = postRepository.create.mock.calls[0][0];
    expect(call.status).toBe('PUBLISHED');
    expect(call.publishedAt).toBeInstanceOf(Date);
    expect(result.status).toBe('PUBLISHED');
  });
});
