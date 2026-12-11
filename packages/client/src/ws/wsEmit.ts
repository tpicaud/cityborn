import type {
  ApiError,
  WsAckCallback,
  WsAckOf,
  WsAckSuccessOf,
  WsClientEvent,
  WsClientEventName,
  WsPayloadArgs,
} from '@cityborn/api';
import {
  ErrorCode,
  emptyWsAckDataSchema,
  parseApiError,
  wsAckSchema,
  wsClientEventDefinitions,
  wsEmitArgs,
} from '@cityborn/api';
import type { SafeParseReturnType } from 'zod';
import type { SocketConnection } from './socketConnection';

const WS_ACK_TIMEOUT_MS: number = 10_000;

const WS_TIMEOUT_STATUS: number = 504;
const WS_UNEXPECTED_ACK_STATUS: number = 500;

export type WsEmit = <Name extends WsClientEventName>(
  event: Name,
  ...payload: WsPayloadArgs<Name>
) => Promise<WsAckSuccessOf<Name>>;

function transportError(
  code: ErrorCode,
  statusCode: number,
  message: string,
): ApiError {
  return { code, statusCode, message };
}

function isWsAckSuccess<Name extends WsClientEventName>(
  ack: WsAckOf<Name>,
): ack is WsAckSuccessOf<Name> {
  return ack.success;
}

function invalidPayloadError(event: string, reason: string): ApiError {
  return {
    code: ErrorCode.BAD_REQUEST,
    statusCode: 400,
    message: `${event}: ${reason}`,
  };
}

export function createWsEmit({
  connection,
  ackTimeoutMs = WS_ACK_TIMEOUT_MS,
}: {
  connection: SocketConnection;
  ackTimeoutMs?: number;
}): WsEmit {
  return <Name extends WsClientEventName>(
    event: Name,
    ...payload: WsPayloadArgs<Name>
  ): Promise<WsAckSuccessOf<Name>> =>
    new Promise<WsAckSuccessOf<Name>>((resolve, reject) => {
      const definition: WsClientEvent | undefined =
        wsClientEventDefinitions[event];

      if (definition?.payload) {
        const outgoing: SafeParseReturnType<unknown, unknown> =
          definition.payload.safeParse(payload[0]);
        if (!outgoing.success)
          return reject(
            invalidPayloadError(event, outgoing.error.issues[0].message),
          );
      }

      const ackSchema: ReturnType<typeof wsAckSchema> = wsAckSchema(
        definition?.ack ?? emptyWsAckDataSchema,
      );
      let settled: boolean = false;

      const timeout: ReturnType<typeof setTimeout> = setTimeout(() => {
        if (settled) return;
        settled = true;
        reject(
          transportError(
            ErrorCode.WS_ACK_TIMEOUT,
            WS_TIMEOUT_STATUS,
            `${event}: no acknowledgement received`,
          ),
        );
      }, ackTimeoutMs);

      const handleAck: WsAckCallback<Name> = (response) => {
        if (settled) return;
        settled = true;
        clearTimeout(timeout);

        const ack: ReturnType<typeof ackSchema.safeParse> =
          ackSchema.safeParse(response);
        if (!ack.success)
          return reject(parseApiError(WS_UNEXPECTED_ACK_STATUS, response));
        if (isWsAckSuccess(response)) return resolve(response);
        reject(parseApiError(WS_UNEXPECTED_ACK_STATUS, ack.data.error));
      };

      connection.emit(event, ...wsEmitArgs<Name>(payload, handleAck));
    });
}
