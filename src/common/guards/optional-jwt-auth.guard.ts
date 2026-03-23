import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
  // Return the user if authenticated, null otherwise — never throw.
  handleRequest(_err: any, user: any) {
    return user ?? null;
  }
}
