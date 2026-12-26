import {
  API_CURRENT_VERSION_HEADER_NAME,
  API_MIN_SUPPORTED_VERSION_HEADER_NAME,
  type ApiVersionInfo,
  buildFullGuessObject,
  buildGame,
  buildSession,
  buildUser,
  buildWorldLocation,
  type CreateWorldLocation,
  CreateWorldLocationSchema,
  contract,
  ErrorCode,
  getApiVersionInfo,
  type Session,
  SessionSchema,
  type User,
  UserSchema,
} from '@cityborn/api';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { PinoLogger } from 'nestjs-pino';
import { RateLimiterRes } from 'rate-limiter-flexible';
import request from 'supertest';
import { RateLimitService } from '../../src/rate-limit/rate-limit.service';
import {
  SESSION_REPOSITORY,
  type SessionRepository,
} from '../../src/session/repositories/session.repository';
import {
  USER_REPOSITORY,
  type UserRepository,
} from '../../src/user/repositories/user.repository';
import { createAccessToken } from '../support/createAccessToken';
import { createTestApp } from '../support/createTestApp';

describe('Production bootstrap', () => {
  let app: NestExpressApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app?.close();
  });

  it('serves ts-rest routes with the API version headers and CORS configuration', async () => {
    const origin: string =
      process.env.CORS_ORIGIN?.split(',')[0] ?? 'http://localhost:3000';
    const version: ApiVersionInfo = getApiVersionInfo();
    await request(app.getHttpServer())
      .get(contract.health.check.path)
      .set('Origin', origin)
      .expect(200)
      .expect(API_CURRENT_VERSION_HEADER_NAME, String(version.currentVersion))
      .expect(
        API_MIN_SUPPORTED_VERSION_HEADER_NAME,
        String(version.minSupportedVersion),
      )
      .expect('Access-Control-Allow-Origin', origin)
      .expect('Access-Control-Allow-Credentials', 'true')
      .expect({});
  });

  it('lets browsers cache the CORS preflight for two hours', async () => {
    const origin: string =
      process.env.CORS_ORIGIN?.split(',')[0] ?? 'http://localhost:3000';

    const response: request.Response = await request(app.getHttpServer())
      .options(contract.pack.getPacks.path)
      .set('Origin', origin)
      .set('Access-Control-Request-Method', 'GET');

    expect(response.headers['access-control-max-age']).toBe('7200');
  });

  it('reads a session from Redis through the real controller and service', async () => {
    const session: Session = buildSession();
    await app.get<SessionRepository>(SESSION_REPOSITORY).save({
      session,
      reconnectTokenHashes: {},
      roundDeadline: null,
    });
    const response: request.Response = await request(app.getHttpServer())
      .get(contract.session.getSession.path.replace(':id', session.id))
      .expect(200);
    expect(SessionSchema.parse(response.body)).toEqual(
      SessionSchema.parse(session),
    );
  });

  it('serializes ts-rest validation failures with the global exception filter', async () => {
    const response: request.Response = await request(app.getHttpServer())
      .post(contract.session.createSession.path)
      .send({ mode: 'invalid' })
      .expect(400);
    expect(response.body).toMatchObject({
      statusCode: 400,
      code: ErrorCode.BAD_REQUEST,
      fieldErrors: [{ path: 'mode', message: expect.any(String) }],
    });
  });

  it('rejects a body over 100kb outside the geometry routes', async () => {
    const response: request.Response = await request(app.getHttpServer())
      .post(contract.session.createSession.path)
      .send({ mode: 'solo', padding: 'x'.repeat(200_000) })
      .expect(413);

    expect(response.body).toMatchObject({
      statusCode: 413,
      code: ErrorCode.BAD_REQUEST,
      message: 'Request body too large',
    });
  });

  it('parses a country-sized geometry on world location creation', async () => {
    const worldLocation: CreateWorldLocation = CreateWorldLocationSchema.parse(
      buildWorldLocation({
        geometry: {
          type: 'Polygon',
          coordinates: [
            Array.from({ length: 80_000 }, (_, index: number) => [
              73.5 + index / 100_000,
              39.3812345,
            ]),
          ],
        },
      }),
    );

    const response: request.Response = await request(app.getHttpServer())
      .post(contract.admin.worldLocation.createWorldLocation.path)
      .send(worldLocation)
      .expect(401);

    expect(response.body).toMatchObject({
      statusCode: 401,
      code: ErrorCode.USER_TOKEN_MISSING,
    });
  });

  it('parses a replayed game with its geometries on game creation', async () => {
    const session: Session = buildSession({
      currentGame: buildGame({
        state: {
          guessObjectsIds: [],
          results: {},
          guessObjects: [
            buildFullGuessObject({
              world_location: buildWorldLocation({
                geometry: {
                  type: 'Polygon',
                  coordinates: [
                    Array.from({ length: 40_000 }, (_, index: number) => [
                      120.1 + index / 100_000,
                      30.2512345,
                    ]),
                  ],
                },
              }),
            }),
          ],
        },
      }),
    });

    const response: request.Response = await request(app.getHttpServer())
      .post(contract.session.createGame.path)
      .send(session)
      .expect(404);

    expect(response.body).toMatchObject({
      statusCode: 404,
      code: ErrorCode.GAME_NO_PUBLISHED_PACK,
    });
  });

  it('logs the contract action when an authentication guard rejects a route', async () => {
    const warn: jest.SpiedFunction<PinoLogger['warn']> = jest
      .spyOn(PinoLogger.prototype, 'warn')
      .mockImplementation(() => undefined);

    try {
      const response: request.Response = await request(app.getHttpServer())
        .get(contract.auth.me.path)
        .expect(401);

      expect(response.body).toMatchObject({
        statusCode: 401,
        code: ErrorCode.USER_TOKEN_MISSING,
      });

      expect(warn).toHaveBeenCalledWith(
        expect.objectContaining({
          event: 'http_request',
          route: '/auth/me',
          action: 'auth.me',
          statusCode: 401,
        }),
        'request',
      );
    } finally {
      warn.mockRestore();
    }
  });

  it('logs the user resolved by the authentication guard', async () => {
    const userRepository: UserRepository = app.get(USER_REPOSITORY);
    const userData: User = buildUser();
    const user: User = await userRepository.create({
      email: userData.email,
      username: userData.username,
      type: userData.type,
    });
    const accessToken: string = await createAccessToken(app, user.id);
    const info: jest.SpiedFunction<PinoLogger['info']> = jest
      .spyOn(PinoLogger.prototype, 'info')
      .mockImplementation(() => undefined);

    try {
      const response: request.Response = await request(app.getHttpServer())
        .get(contract.auth.me.path)
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      expect(UserSchema.parse(response.body)).toMatchObject({
        id: user.id,
        email: user.email,
        username: user.username,
        type: user.type,
        isVerified: user.isVerified,
      });

      expect(info).toHaveBeenCalledWith(
        expect.objectContaining({
          event: 'http_request',
          action: 'auth.me',
          statusCode: 200,
          isAuthenticated: true,
          userId: user.id,
        }),
        'request',
      );
    } finally {
      info.mockRestore();
    }
  });

  it("returns the authenticated user even when another account's email matches its username", async () => {
    const userRepository: UserRepository = app.get(USER_REPOSITORY);
    const aliceData: User = buildUser({
      email: 'alice@example.com',
      username: 'alice',
    });
    const bobData: User = buildUser({
      email: 'bob@example.com',
      username: 'Alice@Example.com',
    });
    await userRepository.create({
      email: aliceData.email,
      username: aliceData.username,
      type: aliceData.type,
    });
    const user: User = await userRepository.create({
      email: bobData.email,
      username: bobData.username,
      type: bobData.type,
    });
    const accessToken: string = await createAccessToken(app, user.id);

    const response: request.Response = await request(app.getHttpServer())
      .get(contract.auth.me.path)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(UserSchema.parse(response.body)).toMatchObject({
      id: user.id,
      email: 'bob@example.com',
      username: 'Alice@Example.com',
    });
  });

  it('logs the contract action when the rate limit guard rejects a route', async () => {
    const rateLimitService: RateLimitService = app.get(RateLimitService);
    const consumeHttp: jest.SpiedFunction<RateLimitService['consumeHttp']> =
      jest
        .spyOn(rateLimitService, 'consumeHttp')
        .mockRejectedValueOnce(new RateLimiterRes(0, 1000, 101, false));
    const warn: jest.SpiedFunction<PinoLogger['warn']> = jest
      .spyOn(PinoLogger.prototype, 'warn')
      .mockImplementation(() => undefined);

    try {
      await request(app.getHttpServer())
        .get(contract.health.check.path)
        .expect(429);

      expect(warn).toHaveBeenCalledWith(
        expect.objectContaining({
          event: 'http_request',
          route: '/health',
          action: 'health.check',
          statusCode: 429,
        }),
        'request',
      );
    } finally {
      consumeHttp.mockRestore();
      warn.mockRestore();
    }
  });

  it('serializes service exceptions with the global exception filter', async () => {
    const response: request.Response = await request(app.getHttpServer())
      .get(contract.session.getSession.path.replace(':id', 'missing'))
      .expect(404);
    expect(response.body).toMatchObject({
      statusCode: 404,
      code: ErrorCode.SESSION_NOT_FOUND,
    });
  });
});
