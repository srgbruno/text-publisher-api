import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../database/prisma.service';
import { Post, PostStatus } from '../../domain/entities/post';
import { PostRepository } from '../../domain/repositories/post-repository.interface';
import { PaginatedResult, PaginationParams } from '../../../../common/interfaces/pagination.interface';

@Injectable()
export class PrismaPostRepository implements PostRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(row: any): Post {
    return new Post(
      row.id,
      row.authorId,
      row.content,
      row.status as PostStatus,
      row.createdAt,
      row.updatedAt,
      row.publishedAt ?? null,
    );
  }

  async create(params: {
    authorId: string;
    content: string;
    status: PostStatus;
    publishedAt?: Date;
  }): Promise<Post> {
    const row = await this.prisma.client.post.create({
      data: {
        authorId: params.authorId,
        content: params.content,
        status: params.status,
        publishedAt: params.publishedAt ?? null,
      },
    });
    return this.toEntity(row);
  }

  async findById(id: string): Promise<Post | null> {
    const row = await this.prisma.client.post.findUnique({ where: { id } });
    return row ? this.toEntity(row) : null;
  }

  async findByIdAndAuthorId(id: string, authorId: string): Promise<Post | null> {
    const row = await this.prisma.client.post.findFirst({
      where: { id, authorId },
    });
    return row ? this.toEntity(row) : null;
  }

  async findByAuthorId(authorId: string, pagination: PaginationParams): Promise<PaginatedResult<Post>> {
    const skip = (pagination.page - 1) * pagination.limit;

    const [total, rows] = await Promise.all([
      this.prisma.client.post.count({ where: { authorId } }),
      this.prisma.client.post.findMany({
        where: { authorId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: pagination.limit,
      }),
    ]);

    return {
      data: rows.map((r: any) => this.toEntity(r)),
      total,
      page: pagination.page,
      limit: pagination.limit,
    };
  }

  async findPublished(pagination: PaginationParams): Promise<PaginatedResult<Post>> {
    const skip = (pagination.page - 1) * pagination.limit;

    const [total, rows] = await Promise.all([
      this.prisma.client.post.count({ where: { status: 'PUBLISHED' } }),
      this.prisma.client.post.findMany({
        where: { status: 'PUBLISHED' },
        orderBy: { publishedAt: 'desc' },
        skip,
        take: pagination.limit,
        include: { author: true },
      }),
    ]);

    return {
      data: rows.map((r: any) =>
        new Post(
          r.id,
          r.authorId,
          r.content,
          r.status as PostStatus,
          r.createdAt,
          r.updatedAt,
          r.publishedAt ?? null,
          { id: r.author.id, email: r.author.email, displayName: r.author.displayName },
        ),
      ),
      total,
      page: pagination.page,
      limit: pagination.limit,
    };
  }

  async update(
    id: string,
    params: Partial<{ content: string; status: PostStatus; publishedAt: Date | null }>,
  ): Promise<Post> {
    const row = await this.prisma.client.post.update({
      where: { id },
      data: params,
    });
    return this.toEntity(row);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.client.post.delete({ where: { id } });
  }
}
