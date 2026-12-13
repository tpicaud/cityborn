import {
  type CreateGuessObject,
  type FullGuessObject,
  type GuessObject,
  type GuessObjectDraft,
  type GuessObjectId,
  GuessObjectIdSchema,
  type PatchGuessObject,
  type WorldLocationId,
} from '@cityborn/api';
import { Inject, Injectable } from '@nestjs/common';
import { TransactionHost } from '@nestjs-cls/transactional';
import type { Prisma, GuessObject as PrismaGuessObject } from '@prisma/client';
import type { PrismaTransactionHost } from '../../prisma/prisma-cls.module';
import type { PrismaGuessObjectWithLocation } from '../mappers/guess-object.mapper';
import {
  GuessObjectMapper,
  PrismaGuessObjectWithFullLocation,
} from '../mappers/guess-object.mapper';
import type {
  GuessObjectFilter,
  GuessObjectRepository,
} from './guess-object.repository';

@Injectable()
export class PrismaGuessObjectRepository implements GuessObjectRepository {
  constructor(
    @Inject(TransactionHost) private readonly txHost: PrismaTransactionHost,
  ) {}

  async findBy(filter: GuessObjectFilter): Promise<GuessObject[]> {
    const rowsGuessObject: PrismaGuessObjectWithLocation[] =
      await this.txHost.tx.guessObject.findMany({
        where: {
          ...(filter.ids && { id: { in: filter.ids } }),
          ...(filter.external_id && {
            source: { path: ['external_id'], equals: filter.external_id },
          }),
        },
        include: { world_location: true },
      });
    return rowsGuessObject.map((obj) => GuessObjectMapper.toGuessObject(obj));
  }

  async findFullBy(filter: GuessObjectFilter): Promise<FullGuessObject[]> {
    const rows: PrismaGuessObjectWithFullLocation[] =
      await this.txHost.tx.guessObject.findMany({
        where: toFullGuessObjectWhere(filter),
        include: { world_location: { include: { geometry: true } } },
      });
    return rows.map((obj) => GuessObjectMapper.toFullGuessObject(obj));
  }

  async findIdsBy(filter: GuessObjectFilter): Promise<GuessObjectId[]> {
    const rows: { id: string }[] = await this.txHost.tx.guessObject.findMany({
      where: toFullGuessObjectWhere(filter),
      select: { id: true },
    });
    return rows.map(({ id }) => GuessObjectIdSchema.parse(id));
  }

  async findByName(name: string): Promise<GuessObjectId | null> {
    const guessObject: { id: string } | null =
      await this.txHost.tx.guessObject.findFirst({
        where: { name: { equals: name, mode: 'insensitive' } },
        select: { id: true },
      });
    return guessObject ? GuessObjectIdSchema.parse(guessObject.id) : null;
  }

  async create(createGuessObject: CreateGuessObject): Promise<GuessObjectId> {
    const prismaGuessObject: PrismaGuessObject =
      await this.txHost.tx.guessObject.create({
        data: {
          name: createGuessObject.name,
          image: createGuessObject.image,
          description: createGuessObject.description,
          short_description: createGuessObject.short_description,
          source: createGuessObject.source,
          world_location_id: createGuessObject.world_location_id,
        },
      });
    return GuessObjectIdSchema.parse(prismaGuessObject.id);
  }

  async update(
    id: GuessObjectId,
    updatedFields: PatchGuessObject,
  ): Promise<GuessObjectId> {
    const data: Prisma.GuessObjectUncheckedUpdateInput = {
      name: updatedFields.name,
      image: updatedFields.image,
      description: updatedFields.description,
      short_description: updatedFields.short_description,
      ...(updatedFields.world_location_id && {
        world_location_id: updatedFields.world_location_id,
      }),
    };

    const updatedObject: PrismaGuessObject =
      await this.txHost.tx.guessObject.update({
        where: { id },
        data,
      });
    return GuessObjectIdSchema.parse(updatedObject.id);
  }

  async delete(id: GuessObjectId): Promise<void> {
    await this.txHost.tx.guessObject.delete({ where: { id } });
  }

  async countByWorldLocationId(
    worldLocationId: WorldLocationId,
  ): Promise<number> {
    return this.txHost.tx.guessObject.count({
      where: { world_location_id: worldLocationId },
    });
  }

  async searchDraftByName(name: string): Promise<GuessObjectDraft[]> {
    const prismaGuessObjects: PrismaGuessObject[] =
      await this.txHost.tx.guessObject.findMany({
        where: { name: { contains: name, mode: 'insensitive' } },
      });
    return prismaGuessObjects.map((obj) =>
      GuessObjectMapper.toGuessObjectDraftFromPrisma(obj),
    );
  }
}

function toFullGuessObjectWhere(
  filter: GuessObjectFilter,
): Prisma.GuessObjectWhereInput {
  return {
    ...(filter.ids && { id: { in: filter.ids } }),
    ...(filter.external_id && {
      source: { path: ['external_id'], equals: filter.external_id },
    }),
    ...(filter.packIds?.length && {
      packs: { some: { id: { in: filter.packIds } } },
    }),
  };
}
