import { Inject, Injectable } from "@nestjs/common";
import { POST_REPOSITORY_TOKEN } from "../../posts.constants";
import { PostRepository } from "../../domain/repositories/post-repository.interface";
import { Post } from "../../domain/entities/post";

export type CreatePostInput = {
  authorId: string;
  content: string;
  publish?: boolean;
};

@Injectable()
export class CreatePostUseCase {
  constructor(
    @Inject(POST_REPOSITORY_TOKEN)
    private readonly postRepository: PostRepository,
  ) {}

  async execute(input: CreatePostInput): Promise<Post> {
    const publish = input.publish ?? false;

    return this.postRepository.create({
      authorId: input.authorId,
      content: input.content,
      status: publish ? "PUBLISHED" : "DRAFT",
      publishedAt: publish ? new Date() : undefined,
    });
  }
}
