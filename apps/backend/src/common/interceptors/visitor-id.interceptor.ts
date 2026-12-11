import {
  type CallHandler,
  type ContextType,
  type ExecutionContext,
  Injectable,
  type NestInterceptor,
} from '@nestjs/common';
import type { Request } from 'express';
import { Observable } from 'rxjs';

type VisitorIdRequest = Request & { visitorId?: string | string[] };

@Injectable()
export class VisitorIdInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const ctx: ContextType = context.getType();
    if (ctx === 'http') {
      const request: VisitorIdRequest = context
        .switchToHttp()
        .getRequest<VisitorIdRequest>();
      const visitorId: string | string[] | undefined =
        request.headers['x-visitor-id'];

      if (visitorId) {
        request.visitorId = visitorId;
      }
    }

    return next.handle();
  }
}
