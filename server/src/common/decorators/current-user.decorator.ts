import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import { CurrentUser as CurrentUserType } from '../types/current-user';

/** Injects the acting user (see CurrentUserMiddleware) into a controller handler. */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): CurrentUserType => {
    const request = ctx.switchToHttp().getRequest<Request>();
    return request.currentUser as CurrentUserType;
  },
);
