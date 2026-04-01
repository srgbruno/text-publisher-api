import { Module } from '@nestjs/common';
import { POST_REPOSITORY_TOKEN } from './posts.constants';
import { PrismaPostRepository } from './infrastructure/persistence/prisma-post.repository';
import { CreatePostUseCase } from './application/use-cases/create-post.usecase';
import { GetPostUseCase } from './application/use-cases/get-post.usecase';
import { ListUserPostsUseCase } from './application/use-cases/list-user-posts.usecase';
import { ListPublishedPostsUseCase } from './application/use-cases/list-published-posts.usecase';
import { UpdatePostUseCase } from './application/use-cases/update-post.usecase';
import { PublishPostUseCase } from './application/use-cases/publish-post.usecase';
import { ArchivePostUseCase } from './application/use-cases/archive-post.usecase';
import { DeletePostUseCase } from './application/use-cases/delete-post.usecase';
import { PostsController } from './presentation/controllers/posts.controller';
import { PostsGateway } from './presentation/gateways/posts.gateway';

@Module({
  providers: [
    {
      provide: POST_REPOSITORY_TOKEN,
      useClass: PrismaPostRepository,
    },
    CreatePostUseCase,
    GetPostUseCase,
    ListUserPostsUseCase,
    ListPublishedPostsUseCase,
    UpdatePostUseCase,
    PublishPostUseCase,
    ArchivePostUseCase,
    DeletePostUseCase,
    PostsGateway,
  ],
  controllers: [PostsController],
})
export class PostsModule {}
