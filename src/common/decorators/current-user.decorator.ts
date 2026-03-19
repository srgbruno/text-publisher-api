import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentUser = createParamDecorator((data: unknown, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest();
  // AuthGuard('jwt') will set request.user
  return data ? request.user?.[data as never] : request.user;
});

