import {
  buildTheme,
  buildUpdatePack,
  buildUser,
  buildWorldLocation,
  type CreateGuessObject,
  contract,
  type GuessObjectId,
  GuessObjectUuidIdSchema,
  type Theme,
  type UpdatePack,
  type User,
  type WorldLocation,
} from '@cityborn/api';
import type { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { PrismaService } from '../../src/prisma/prisma.service';
import { createAccessToken } from '../support/createAccessToken';
import { createTestApp } from '../support/createTestApp';

describe('Guess object admin routes', () => {
  let app: NestExpressApplication;
  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(async () => {
    await app?.close();
  });

  it('adds a personality already in another pack to a new pack without changing it', async () => {
    const prisma: PrismaService = app.get(PrismaService);
    const admin: User = buildUser({ role: 'admin' });
    await prisma.user.create({ data: admin });
    const token: string = await createAccessToken(app, admin.id);
    const theme: Theme = buildTheme({
      id: '244b803a-63aa-460a-a40d-4eea0ec2be50',
      name: 'Divers',
    });
    await prisma.theme.create({ data: theme });
    const location: WorldLocation = buildWorldLocation();
    const otherLocation: WorldLocation = buildWorldLocation({
      id: 'location-2',
      source: { provider: 'nominatim', external_id: '7445' },
    });
    await prisma.worldLocation.createMany({
      data: [location, otherLocation].map((worldLocation: WorldLocation) => ({
        id: worldLocation.id,
        osm_type: worldLocation.osm_type,
        external_id: worldLocation.source.external_id,
        name: worldLocation.name,
        display_name: worldLocation.display_name,
        centroid: worldLocation.centroid,
        source: worldLocation.source,
      })),
    });
    const existing: { id: string } = await prisma.guessObject.create({
      data: {
        name: '50 Cent',
        description: 'Rappeur new-yorkais',
        world_location_id: location.id,
        packs: { create: { name: 'Musique' } },
      },
    });
    const rapPack: { id: string } = await prisma.pack.create({
      data: { name: 'Rap' },
    });
    const createGuessObject: CreateGuessObject = {
      name: ' 50 cent ',
      description: 'Autre description',
      world_location_id: otherLocation.id,
    };

    const createdResponse: request.Response = await request(app.getHttpServer())
      .post(contract.admin.guessObjects.createGuessObject.path)
      .set('Authorization', `Bearer ${token}`)
      .send(createGuessObject)
      .expect(201);
    const guessObjectId: GuessObjectId = GuessObjectUuidIdSchema.parse(
      createdResponse.text,
    );
    const updatePack: UpdatePack = buildUpdatePack({
      id: rapPack.id,
      name: 'Rap',
      connectIds: [guessObjectId],
    });
    await request(app.getHttpServer())
      .put(contract.admin.pack.updatePack.path.replace(':id', rapPack.id))
      .set('Authorization', `Bearer ${token}`)
      .send(updatePack)
      .expect(200);

    expect(guessObjectId).toBe(existing.id);
    await expect(
      prisma.guessObject.findMany({
        select: {
          id: true,
          name: true,
          description: true,
          world_location_id: true,
          packs: { select: { name: true }, orderBy: { name: 'asc' } },
        },
      }),
    ).resolves.toEqual([
      {
        id: existing.id,
        name: '50 Cent',
        description: 'Rappeur new-yorkais',
        world_location_id: location.id,
        packs: [{ name: 'Musique' }, { name: 'Rap' }],
      },
    ]);
  });
});
