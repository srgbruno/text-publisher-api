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
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from "@nestjs/swagger";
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
import { PostsGateway } from "../gateways/posts.gateway";

@ApiTags("Posts")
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
    private readonly postsGateway: PostsGateway,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new post' })
  @ApiResponse({ status: 201, description: 'Post created successfully', type: PostResponseDto })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async create(
    @CurrentUser("id") userId: string,
    @Body() dto: CreatePostDto,
  ): Promise<PostResponseDto> {
    const post = await this.createPostUseCase.execute({
      authorId: userId,
      content: dto.content,
      publish: dto.publish,
    });
    const responseDto = PostResponseDto.from(post);
    if (post.status === 'PUBLISHED') {
      this.postsGateway.notifyPostPublished(responseDto);
    }
    return responseDto;
  }

  @Get()
  @ApiOperation({ summary: 'List all published posts' })
  @ApiResponse({ status: 200, description: 'Paginated list of published posts', type: PaginatedPostsResponseDto })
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
  @ApiBearerAuth()
  @ApiOperation({ summary: 'List all posts belonging to the authenticated user' })
  @ApiResponse({ status: 200, description: 'Paginated list of the user\'s posts', type: PaginatedPostsResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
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
  @ApiOperation({ summary: 'Get a single post by ID (owners can also retrieve their own drafts)' })
  @ApiParam({ name: 'id', description: 'Post ID' })
  @ApiResponse({ status: 200, description: 'Post found', type: PostResponseDto })
  @ApiResponse({ status: 404, description: 'Post not found' })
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
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update the content of a draft post' })
  @ApiParam({ name: 'id', description: 'Post ID' })
  @ApiResponse({ status: 200, description: 'Post updated successfully', type: PostResponseDto })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Post not found' })
  @ApiResponse({ status: 409, description: 'Post cannot be edited in its current status' })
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
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Publish a draft post' })
  @ApiParam({ name: 'id', description: 'Post ID' })
  @ApiResponse({ status: 200, description: 'Post published successfully', type: PostResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Post not found' })
  @ApiResponse({ status: 409, description: 'Post cannot be published from its current status' })
  async publish(
    @Param("id") id: string,
    @CurrentUser("id") userId: string,
  ): Promise<PostResponseDto> {
    try {
      const post = await this.publishPostUseCase.execute({
        postId: id,
        authorId: userId,
      });
      const dto = PostResponseDto.from(post);
      this.postsGateway.notifyPostPublished(dto);
      return dto;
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
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Archive a published post' })
  @ApiParam({ name: 'id', description: 'Post ID' })
  @ApiResponse({ status: 200, description: 'Post archived successfully', type: PostResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Post not found' })
  @ApiResponse({ status: 409, description: 'Post cannot be archived from its current status' })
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
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a post' })
  @ApiParam({ name: 'id', description: 'Post ID' })
  @ApiResponse({ status: 204, description: 'Post deleted successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Post not found' })
  @ApiResponse({ status: 409, description: 'Post cannot be deleted from its current status' })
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
