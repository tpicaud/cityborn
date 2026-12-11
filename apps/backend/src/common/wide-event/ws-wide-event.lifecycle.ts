import { AsyncResource } from 'node:async_hooks';
import { IncomingHttpHeaders } from 'node:http';
import type { WsLifecycleEventName } from '@cityborn/api';
import { Injectable } from '@nestjs/common';
import { defer, finalize, Observable, tap } from 'rxjs';
import { resolveClientIpFromHeaders } from '../../rate-limit/resolve-client-ip';
import type { AppSocket } from '../types/app-socket';
import type { AuthSession } from '../types/auth-session';
import {
  createWsWideEvent,
  firstHeaderValue,
  WS_CONNECT_EVENT_NAME,
  type WsWideEventInit,
  type WsWideEventKind,
  type WsWideEventName,
} from './wide-event';
import { WideEventService } from './wide-event.service';

@Injectable()
export class WsWideEventLifecycle {
  constructor(private readonly wideEventService: WideEventService) {}

  run(
    client: AppSocket,
    eventName: string,
    handler: () => Observable<unknown>,
  ): Observable<unknown> {
    return new Observable((subscriber) => {
      const init: WsWideEventInit = this.createSocketWideEvent(
        client,
        'message',
        eventName,
      );
      return this.wideEventService.run(init, () => {
        this.enrichSocketAuth(client);
        let completed: boolean = false;
        return defer(handler)
          .pipe(
            tap({
              complete: () => {
                completed = true;
              },
            }),
            finalize(
              AsyncResource.bind(() =>
                this.wideEventService.finish({ aborted: !completed }),
              ),
            ),
          )
          .subscribe(subscriber);
      });
    });
  }

  runConnection<Result>(
    client: AppSocket,
    handler: () => Promise<Result>,
  ): Promise<Result> {
    return this.runLifecycle(
      client,
      'connection',
      WS_CONNECT_EVENT_NAME,
      handler,
    );
  }

  runDisconnection<Result>(
    client: AppSocket,
    eventName: WsLifecycleEventName,
    handler: () => Promise<Result>,
  ): Promise<Result> {
    return this.runLifecycle(client, 'disconnection', eventName, handler);
  }

  private runLifecycle<Result>(
    client: AppSocket,
    kind: 'connection' | 'disconnection',
    eventName: WsWideEventName,
    handler: () => Promise<Result>,
  ): Promise<Result> {
    return this.wideEventService.run(
      this.createSocketWideEvent(client, kind, eventName),
      async () => {
        try {
          return await handler();
        } finally {
          this.enrichSocketAuth(client);
          this.wideEventService.finish();
        }
      },
    );
  }

  private createSocketWideEvent(
    client: AppSocket,
    kind: WsWideEventKind,
    eventName: string,
  ): WsWideEventInit {
    const headers: IncomingHttpHeaders = client.handshake.headers;
    return createWsWideEvent({
      kind,
      eventName,
      socketId: client.id,
      ip: resolveClientIpFromHeaders(headers, client.handshake.address),
      userAgent: headers['user-agent'],
      visitorId: client.data.visitorId,
      client: firstHeaderValue(headers['x-client-name']),
      clientVersion: firstHeaderValue(headers['x-client-version']),
    });
  }

  private enrichSocketAuth(client: AppSocket): void {
    const authSession: AuthSession | null = client.data.authSession;
    this.wideEventService.enrichAuth(
      authSession
        ? { isAuthenticated: true, userId: authSession.user.id }
        : { isAuthenticated: false },
    );
  }
}
