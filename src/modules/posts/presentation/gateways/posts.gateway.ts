import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { PostResponseDto } from '../dto/post-response.dto';

@WebSocketGateway({ cors: { origin: '*' } })
export class PostsGateway {
  @WebSocketServer()
  server!: Server;

  notifyPostPublished(post: PostResponseDto): void {
    this.server.emit('post.published', post);
  }
}
