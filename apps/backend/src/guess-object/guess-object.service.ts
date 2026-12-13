import type {
  CreateGuessObject,
  FullGuessObject,
  GameConfig,
  GuessObject,
  GuessObjectDraft,
  GuessObjectId,
  PatchGuessObject,
  WorldLocationId,
} from '@cityborn/api';
import { ErrorCode } from '@cityborn/api';
import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Transactional } from '@nestjs-cls/transactional';
import {
  PACK_REPOSITORY,
  type PackRepository,
} from '../pack/repositories/pack.repository';
import { WorldLocationService } from '../world-location/world-location.service';
import { GuessObjectImageVerifier } from './guess-object-image.verifier';
import {
  GUESS_OBJECT_REPOSITORY,
  type GuessObjectFilter,
  type GuessObjectRepository,
} from './repositories/guess-object.repository';

@Injectable()
export class GuessObjectService {
  constructor(
    @Inject(GUESS_OBJECT_REPOSITORY)
    private readonly guessObjectRepository: GuessObjectRepository,
    @Inject(PACK_REPOSITORY)
    private readonly packRepository: PackRepository,
    private readonly worldLocationService: WorldLocationService,
    private readonly guessObjectImageVerifier: GuessObjectImageVerifier,
  ) {}

  async findBy(filter: GuessObjectFilter): Promise<GuessObject[]> {
    return this.guessObjectRepository.findBy(filter);
  }

  async findFullBy(filter: GuessObjectFilter): Promise<FullGuessObject[]> {
    return this.guessObjectRepository.findFullBy(filter);
  }

  async findShuffledGuessObjectsByGameConfig(
    gameConfig: GameConfig,
  ): Promise<FullGuessObject[]> {
    const candidateIds: GuessObjectId[] =
      await this.guessObjectRepository.findIdsBy({
        packIds: gameConfig.packs?.map((pack) => pack.id),
      });
    const drawnIds: GuessObjectId[] = shuffle(candidateIds).slice(
      0,
      gameConfig.nbOfObjects,
    );
    if (drawnIds.length === 0) return [];
    const drawnObjects: FullGuessObject[] =
      await this.guessObjectRepository.findFullBy({ ids: drawnIds });
    const drawnObjectsById: Map<GuessObjectId, FullGuessObject> = new Map(
      drawnObjects.map((guessObject) => [guessObject.id, guessObject]),
    );
    return drawnIds.flatMap((id) => drawnObjectsById.get(id) ?? []);
  }

  async create(createGuessObject: CreateGuessObject): Promise<GuessObjectId> {
    if (createGuessObject.image) {
      const existingGuessObjectId: GuessObjectId | null =
        await this.guessObjectRepository.findByName(createGuessObject.name);
      if (!existingGuessObjectId) {
        await this.guessObjectImageVerifier.verify(createGuessObject.image);
      }
    }
    return this.createIfMissing(createGuessObject);
  }

  @Transactional()
  private async createIfMissing(
    createGuessObject: CreateGuessObject,
  ): Promise<GuessObjectId> {
    const worldLocation: { id: WorldLocationId } | null =
      await this.worldLocationService.get(createGuessObject.world_location_id);
    if (!worldLocation) {
      throw new BadRequestException({
        code: ErrorCode.BAD_REQUEST,
        message: `World location ${createGuessObject.world_location_id} not found`,
      });
    }

    const existingGuessObjectId: GuessObjectId | null =
      await this.guessObjectRepository.findByName(createGuessObject.name);
    if (existingGuessObjectId) {
      return existingGuessObjectId;
    }

    return this.guessObjectRepository.create(createGuessObject);
  }

  async update(
    id: GuessObjectId,
    updatedFields: PatchGuessObject,
  ): Promise<GuessObjectId> {
    if (updatedFields.image) {
      const [guessObject]: GuessObject[] =
        await this.guessObjectRepository.findBy({ ids: [id] });
      if (updatedFields.image !== guessObject?.image) {
        await this.guessObjectImageVerifier.verify(updatedFields.image);
      }
    }
    return this.guessObjectRepository.update(id, updatedFields);
  }

  @Transactional()
  async delete(id: GuessObjectId): Promise<void> {
    const [guessObject] = await this.guessObjectRepository.findBy({
      ids: [id],
    });
    if (!guessObject) {
      throw new NotFoundException({
        code: ErrorCode.GUESS_OBJECTS_NOT_FOUND,
        message: `Guess object not found`,
      });
    }

    const packsCount: number =
      await this.packRepository.countByGuessObjectId(id);
    if (packsCount > 0) {
      throw new BadRequestException({
        code: ErrorCode.BAD_REQUEST,
        message: `Cannot delete guess object because it belongs to one or more packs`,
      });
    }

    await this.guessObjectRepository.delete(id);
    const count: number =
      await this.guessObjectRepository.countByWorldLocationId(
        guessObject.world_location_preview.id,
      );
    if (count === 0) {
      await this.worldLocationService.delete(
        guessObject.world_location_preview.id,
      );
    }
  }

  async searchDraftByName(name: string): Promise<GuessObjectDraft[]> {
    return this.guessObjectRepository.searchDraftByName(name);
  }
}

function shuffle<Item>(items: Item[]): Item[] {
  const shuffled: Item[] = [...items];
  shuffled.forEach((_, index) => {
    const swapIndex: number = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [
      shuffled[swapIndex],
      shuffled[index],
    ];
  });
  return shuffled;
}
