import {
  type CreatePack,
  ErrorCode,
  type FullPack,
  type GuessObjectId,
  type Pack,
  type PackId,
  type PackTree,
  type UpdatePack,
} from '@cityborn/api';
import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Transactional } from '@nestjs-cls/transactional';
import { GuessObjectService } from '../guess-object/guess-object.service';
import { ThemeService } from '../theme/theme.service';
import {
  PACK_REPOSITORY,
  type PackRepository,
} from './repositories/pack.repository';

function toLeafPackTree(pack: Pack): PackTree {
  return { ...pack, children: [] };
}

@Injectable()
export class PackService {
  constructor(
    @Inject(PACK_REPOSITORY)
    private readonly packRepository: PackRepository,
    private readonly guessObjectService: GuessObjectService,
    private readonly themeService: ThemeService,
  ) {}

  async findTrees(): Promise<PackTree[]> {
    const packs: Pack[] = await this.findAll();
    return packs.map(toLeafPackTree);
  }

  async findPublishedTrees(): Promise<PackTree[]> {
    const packs: Pack[] = await this.findPublished();
    return packs.map(toLeafPackTree);
  }

  async findAll(): Promise<Pack[]> {
    return this.packRepository.findBy({});
  }

  async findPublished(): Promise<Pack[]> {
    return this.packRepository.findBy({ isPublished: true });
  }

  async findById(id: PackId): Promise<Pack> {
    return this.findOne({ id });
  }

  async findPublishedById(id: PackId): Promise<Pack> {
    return this.findOne({ id, isPublished: true });
  }

  async findFullById(id: PackId): Promise<FullPack> {
    const [pack]: FullPack[] = await this.packRepository.findFullBy({
      ids: [id],
    });
    if (!pack) {
      throw new NotFoundException({
        code: ErrorCode.PACK_NOT_FOUND,
        message: `Pack with id ${id} not found`,
      });
    }
    return pack;
  }

  async create(data: CreatePack): Promise<Pack> {
    if (data.isPublished && data.image === undefined)
      throw new BadRequestException({
        code: ErrorCode.PACK_IMAGE_REQUIRED,
        message: 'A pack cannot be published without an image',
      });
    return this.packRepository.create(data);
  }

  @Transactional()
  async update(packId: PackId, data: UpdatePack): Promise<Pack> {
    if (data.isPublished && data.image === undefined) {
      const pack: Pack = await this.findById(packId);
      if (pack.image === undefined)
        throw new BadRequestException({
          code: ErrorCode.PACK_IMAGE_REQUIRED,
          message: 'A pack cannot be published without an image',
        });
    }
    if (data.themeId !== undefined) {
      await this.themeService.findById(data.themeId);
    }
    const updatedPack: Pack = await this.packRepository.update(packId, data);
    if (data.themeId !== undefined)
      await this.packRepository.leaveOtherThemeCatalogSections({
        packId,
        themeId: data.themeId,
      });
    await this.deleteOrphanGuessObjects(data.disconnectIds ?? []);
    return updatedPack;
  }

  @Transactional()
  async delete(id: PackId): Promise<void> {
    const pack: FullPack = await this.findFullById(id);

    await this.packRepository.delete(id);
    await this.deleteOrphanGuessObjects(
      pack.guessObjects.map((guessObject) => guessObject.id),
    );
  }

  private async findOne({
    id,
    isPublished,
  }: {
    id: PackId;
    isPublished?: boolean;
  }): Promise<Pack> {
    const [pack]: Pack[] = await this.packRepository.findBy({
      ids: [id],
      isPublished,
    });
    if (!pack) {
      throw new NotFoundException({
        code: ErrorCode.PACK_NOT_FOUND,
        message: `Pack with id ${id} not found`,
      });
    }
    return pack;
  }

  private async deleteOrphanGuessObjects(
    guessObjectIds: GuessObjectId[],
  ): Promise<void> {
    const [guessObjectId, ...remainingGuessObjectIds] = guessObjectIds;
    if (guessObjectId === undefined) return;

    const count: number =
      await this.packRepository.countByGuessObjectId(guessObjectId);
    if (count === 0) await this.guessObjectService.delete(guessObjectId);
    await this.deleteOrphanGuessObjects(remainingGuessObjectIds);
  }
}
