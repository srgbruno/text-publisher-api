import {
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { JwtAuthGuard } from "../../../../common/guards/jwt-auth.guard";
import { OptionalJwtAuthGuard } from "../../../../common/guards/optional-jwt-auth.guard";
import { CurrentUser } from "../../../../common/decorators/current-user.decorator";
import { CreatePostDto } from "../dto/create-post.dto";
import { UpdatePostDto } from "../dto/update-post.dto";
import { PaginatedPostsQueryDto } from "../dto/paginated-posts-query.dto";
import {
  PaginatedPostsResponseDto,
  PostResponseDto,
} from "../dto/post-response.dto";
import { CreatePostUseCase } from "../../application/use-cases/create-post.usecase";
import { GetPostUseCase } from "../../application/use-cases/get-post.usecase";
import { ListUserPostsUseCase } from "../../application/use-cases/list-user-posts.usecase";
import { ListPublishedPostsUseCase } from "../../application/use-cases/list-published-posts.usecase";
import { UpdatePostUseCase } from "../../application/use-cases/update-post.usecase";
import { PublishPostUseCase } from "../../application/use-cases/publish-post.usecase";
import { ArchivePostUseCase } from "../../application/use-cases/archive-post.usecase";
import { DeletePostUseCase } from "../../application/use-cases/delete-post.usecase";
import { PostNotFoundError } from "../../application/errors/post-not-found.error";
import { PostInvalidStatusTransitionError } from "../../application/errors/post-invalid-status-transition.error";

@Controller("posts")
export class PostsController {
  constructor(
    private readonly createPostUseCase: CreatePostUseCase,
    private readonly getPostUseCase: GetPostUseCase,
    private readonly listUserPostsUseCase: ListUserPostsUseCase,
    private readonly listPublishedPostsUseCase: ListPublishedPostsUseCase,
    private readonly updatePostUseCase: UpdatePostUseCase,
    private readonly publishPostUseCase: PublishPostUseCase,
    private readonly archivePostUseCase: ArchivePostUseCase,
    private readonly deletePostUseCase: DeletePostUseCase,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async create(
    @CurrentUser("id") userId: string,
    @Body() dto: CreatePostDto,
  ): Promise<PostResponseDto> {
    const post = await this.createPostUseCase.execute({
      authorId: userId,
      content: dto.content,
      publish: dto.publish,
    });
    return PostResponseDto.from(post);
  }

  @Get()
  async listPublished(
    @Query() query: PaginatedPostsQueryDto,
  ): Promise<PaginatedPostsResponseDto> {
    const result = await this.listPublishedPostsUseCase.execute({
      page: query.page ?? 1,
      limit: query.limit ?? 20,
    });
    return PaginatedPostsResponseDto.from(result);
  }

  @UseGuards(JwtAuthGuard)
  @Get("me")
  async listMyPosts(
    @CurrentUser("id") userId: string,
    @Query() query: PaginatedPostsQueryDto,
  ): Promise<PaginatedPostsResponseDto> {
    const result = await this.listUserPostsUseCase.execute({
      authorId: userId,
      page: query.page ?? 1,
      limit: query.limit ?? 20,
    });
    return PaginatedPostsResponseDto.from(result);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get(":id")
  async getOne(
    @Param("id") id: string,
    @CurrentUser("id") userId: string | undefined,
  ): Promise<PostResponseDto> {
    try {
      const post = await this.getPostUseCase.execute({
        postId: id,
        requesterId: userId,
      });
      return PostResponseDto.from(post);
    } catch (err) {
      if (err instanceof PostNotFoundError)
        throw new NotFoundException(err.message);
      throw err;
    }
  }

  @UseGuards(JwtAuthGuard)
  @Patch(":id")
  async update(
    @Param("id") id: string,
    @CurrentUser("id") userId: string,
    @Body() dto: UpdatePostDto,
  ): Promise<PostResponseDto> {
    try {
      const post = await this.updatePostUseCase.execute({
        postId: id,
        authorId: userId,
        content: dto.content,
      });
      return PostResponseDto.from(post);
    } catch (err) {
      if (err instanceof PostNotFoundError)
        throw new NotFoundException(err.message);
      if (err instanceof PostInvalidStatusTransitionError)
        throw new ConflictException(err.message);
      throw err;
    }
  }

  @UseGuards(JwtAuthGuard)
  @Patch(":id/publish")
  async publish(
    @Param("id") id: string,
    @CurrentUser("id") userId: string,
  ): Promise<PostResponseDto> {
    try {
      const post = await this.publishPostUseCase.execute({
        postId: id,
        authorId: userId,
      });
      return PostResponseDto.from(post);
    } catch (err) {
      if (err instanceof PostNotFoundError)
        throw new NotFoundException(err.message);
      if (err instanceof PostInvalidStatusTransitionError)
        throw new ConflictException(err.message);
      throw err;
    }
  }

  @UseGuards(JwtAuthGuard)
  @Patch(":id/archive")
  async archive(
    @Param("id") id: string,
    @CurrentUser("id") userId: string,
  ): Promise<PostResponseDto> {
    try {
      const post = await this.archivePostUseCase.execute({
        postId: id,
        authorId: userId,
      });
      return PostResponseDto.from(post);
    } catch (err) {
      if (err instanceof PostNotFoundError)
        throw new NotFoundException(err.message);
      if (err instanceof PostInvalidStatusTransitionError)
        throw new ConflictException(err.message);
      throw err;
    }
  }

  @UseGuards(JwtAuthGuard)
  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(
    @Param("id") id: string,
    @CurrentUser("id") userId: string,
  ): Promise<void> {
    try {
      await this.deletePostUseCase.execute({ postId: id, authorId: userId });
    } catch (err) {
      if (err instanceof PostNotFoundError)
        throw new NotFoundException(err.message);
      if (err instanceof PostInvalidStatusTransitionError)
        throw new ConflictException(err.message);
      throw err;
    }
  }
}
