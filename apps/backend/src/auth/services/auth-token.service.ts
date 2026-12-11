import { createHash, randomUUID } from 'node:crypto';
import type { UserId, Username } from '@cityborn/api';
import {
  type AuthResponse,
  ErrorCode,
  UserIdSchema,
  UsernameSchema,
} from '@cityborn/api';
import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JsonWebTokenError, JwtService } from '@nestjs/jwt';
import { z } from 'zod';
import type { AuthVersion } from '../../common/types/auth-session';
import {
  type AuthSession,
  AuthVersionSchema,
} from '../../common/types/auth-session';
import type { WideEventTokenRejectionContext } from '../../common/wide-event/wide-event';
import { WideEventService } from '../../common/wide-event/wide-event.service';
import { AUTH_CONFIG, type AuthConfig } from '../../config/config.module';
import { UserService } from '../../user/user.service';
import {
  CONSUMED_REFRESH_TOKEN_REPOSITORY,
  type ConsumedRefreshTokenRepository,
} from '../repositories/consumed-refresh-token.repository';

const ACCESS_TOKEN_TTL_SECONDS: number = 15 * 60;
export const REFRESH_TOKEN_TTL_SECONDS: number = 7 * 24 * 60 * 60;

const AuthTokenPayloadSchema = z.object({
  id: UserIdSchema,
  authVersion: AuthVersionSchema.optional().default(0),
  iat: z.number().int().optional(),
  exp: z.number().int().optional(),
});

export type AuthTokenPayload = z.infer<typeof AuthTokenPayloadSchema>;

const RefreshTokenPayloadSchema = AuthTokenPayloadSchema.extend({
  exp: z.number().int(),
});

type RefreshTokenPayload = z.infer<typeof RefreshTokenPayloadSchema>;

const RejectedTokenClaimsSchema = z.object({
  id: z.string().max(64).optional().catch(undefined),
  iat: z.number().int().optional().catch(undefined),
  exp: z.number().int().optional().catch(undefined),
});

type RejectedTokenClaims = z.infer<typeof RejectedTokenClaimsSchema>;

export type AuthTokenPair = Pick<
  AuthResponse,
  'access_token' | 'refresh_token'
>;

@Injectable()
export class AuthTokenService {
  constructor(
    private readonly jwtService: JwtService,
    @Inject(AUTH_CONFIG) private readonly authConfig: AuthConfig,
    private readonly userService: UserService,
    private readonly wideEventService: WideEventService,
    @Inject(CONSUMED_REFRESH_TOKEN_REPOSITORY)
    private readonly consumedRefreshTokenRepository: ConsumedRefreshTokenRepository,
  ) {}

  async issueTokenPair(authSession: AuthSession): Promise<AuthTokenPair> {
    const { user, authVersion } = authSession;
    const payload: {
      id: UserId;
      username: Username;
      email: string;
      authVersion: AuthVersion;
    } = {
      id: UserIdSchema.parse(user.id),
      username: UsernameSchema.parse(user.username),
      email: user.email,
      authVersion,
    };
    const [accessToken, refreshToken]: [string, string] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.authConfig.jwtAccessSecret,
        expiresIn: ACCESS_TOKEN_TTL_SECONDS,
      }),
      this.jwtService.signAsync(payload, {
        secret: this.authConfig.jwtRefreshSecret,
        expiresIn: REFRESH_TOKEN_TTL_SECONDS,
        jwtid: randomUUID(),
      }),
    ]);
    return { access_token: accessToken, refresh_token: refreshToken };
  }

  async verifyAccessToken(accessToken: string): Promise<AuthTokenPayload> {
    const payload: unknown = await this.verifyToken({
      token: accessToken,
      secret: this.authConfig.jwtAccessSecret,
    });
    return AuthTokenPayloadSchema.parse(payload);
  }

  async authenticateAccessToken(
    accessToken: string,
  ): Promise<AuthSession | null> {
    const payload: AuthTokenPayload = await this.verifyAccessToken(accessToken);
    return await this.resolveAuthSession(payload);
  }

  async redeemRefreshToken(refreshToken: string): Promise<AuthSession | null> {
    const payload: RefreshTokenPayload =
      await this.verifyRefreshToken(refreshToken);
    const authSession: AuthSession | null =
      await this.resolveAuthSession(payload);
    if (!authSession) return null;

    const consumed: boolean = await this.consumeRefreshToken({
      refreshToken,
      payload,
    });
    if (!consumed) {
      throw new UnauthorizedException({
        code: ErrorCode.USER_INVALID_TOKEN,
        message: 'Refresh token already used or revoked',
      });
    }
    return authSession;
  }

  async revokeRefreshToken(refreshToken: string): Promise<void> {
    const payload: RefreshTokenPayload | null = await this.verifyRefreshToken(
      refreshToken,
    ).catch(() => null);
    if (!payload) return;

    await this.consumeRefreshToken({ refreshToken, payload });
  }

  async resolveAuthSession(
    payload: AuthTokenPayload,
  ): Promise<AuthSession | null> {
    const authSession: AuthSession | null =
      await this.userService.findAuthSessionById(payload.id);
    if (!authSession) return null;
    if (authSession.authVersion === payload.authVersion) {
      return authSession;
    }

    this.wideEventService.enrichTokenRejection({
      tokenRejectionReason: 'session revoked',
      rejectedTokenUserId: payload.id,
      rejectedTokenIat: payload.iat,
      rejectedTokenExp: payload.exp,
    });
    throw new UnauthorizedException({
      code: ErrorCode.USER_INVALID_TOKEN,
      message: 'Session revoked',
    });
  }

  private async verifyRefreshToken(
    refreshToken: string,
  ): Promise<RefreshTokenPayload> {
    const payload: unknown = await this.verifyToken({
      token: refreshToken,
      secret: this.authConfig.jwtRefreshSecret,
    });
    return RefreshTokenPayloadSchema.parse(payload);
  }

  private async verifyToken({
    token,
    secret,
  }: {
    token: string;
    secret: string;
  }): Promise<unknown> {
    try {
      return await this.jwtService.verifyAsync(token, { secret });
    } catch (error) {
      if (error instanceof JsonWebTokenError) {
        this.wideEventService.enrichTokenRejection(
          this.describeTokenRejection({ token, reason: error.message }),
        );
      }
      throw error;
    }
  }

  private describeTokenRejection({
    token,
    reason,
  }: {
    token: string;
    reason: string;
  }): WideEventTokenRejectionContext {
    const parsedClaims: z.SafeParseReturnType<unknown, RejectedTokenClaims> =
      RejectedTokenClaimsSchema.safeParse(this.decodeUnverified(token));
    if (!parsedClaims.success) {
      return { tokenRejectionReason: reason };
    }

    const claims: RejectedTokenClaims = parsedClaims.data;
    return {
      tokenRejectionReason: reason,
      rejectedTokenUserId: claims.id,
      rejectedTokenIat: claims.iat,
      rejectedTokenExp: claims.exp,
    };
  }

  private decodeUnverified(token: string): unknown {
    try {
      return this.jwtService.decode(token);
    } catch {
      return null;
    }
  }

  private async consumeRefreshToken({
    refreshToken,
    payload,
  }: {
    refreshToken: string;
    payload: RefreshTokenPayload;
  }): Promise<boolean> {
    const refreshTokenHash: string = createHash('sha256')
      .update(refreshToken)
      .digest('hex');
    return await this.consumedRefreshTokenRepository.consume({
      refreshTokenHash,
      expiresAt: new Date(payload.exp * 1000),
    });
  }
}
