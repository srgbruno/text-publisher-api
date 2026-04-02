import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { AsyncApiPub } from 'nestjs-asyncapi';
import { Server } from 'socket.io';
import { PostResponseDto } from '../dto/post-response.dto';

@WebSocketGateway({ cors: { origin: '*' } })
export class PostsGateway {
  @WebSocketServer()
  server!: Server;

  @AsyncApiPub({
    channel: 'post.published',
    summary: 'Emitted when a post transitions to PUBLISHED status',
    description:
      'Broadcast to all connected clients when a post is published via ' +
      'PATCH /api/posts/:id/publish or POST /api/posts with { publish: true }.',
    message: { payload: PostResponseDto },
  })
  notifyPostPublished(post: PostResponseDto): void {
    this.server.emit('post.published', post);
  }
}
