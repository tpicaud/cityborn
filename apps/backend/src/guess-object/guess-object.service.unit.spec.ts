import type {
  CreateGuessObject,
  FullGuessObject,
  GameConfig,
  GuessObject,
  GuessObjectDraft,
  GuessObjectId,
  Pack,
  WorldLocationId,
} from '@cityborn/api';
import {
  buildFullGuessObject,
  buildGameConfig,
  buildGuessObject,
  buildGuessObjectDraft,
  buildPack,
  ErrorCode,
  GuessObjectIdSchema,
  WorldLocationIdSchema,
} from '@cityborn/api';
import type { DeepMocked } from '@golevelup/ts-jest';
import { createMock } from '@golevelup/ts-jest';
import { BadRequestException } from '@nestjs/common';
import type { PackRepository } from '../pack/repositories/pack.repository';
import type { WorldLocationService } from '../world-location/world-location.service';
import { GuessObjectService } from './guess-object.service';
import type { GuessObjectImageVerifier } from './guess-object-image.verifier';
import type {
  GuessObjectFilter,
  GuessObjectRepository,
} from './repositories/guess-object.repository';

jest.mock('@nestjs-cls/transactional', () => ({
  Transactional:
    () =>
    (
      _target: object,
      _propertyKey: string | symbol,
      descriptor: PropertyDescriptor,
    ) =>
      descriptor,
}));

const guessObjectId: (value: string) => GuessObjectId = (value: string) =>
  GuessObjectIdSchema.parse(value);
const worldLocationId: (value: string) => WorldLocationId = (value: string) =>
  WorldLocationIdSchema.parse(value);

function buildGuessObjectService() {
  const guessObjectRepository: DeepMocked<GuessObjectRepository> =
    createMock<GuessObjectRepository>();
  const packRepository: DeepMocked<PackRepository> =
    createMock<PackRepository>();
  const worldLocationService: DeepMocked<WorldLocationService> =
    createMock<WorldLocationService>();
  const guessObjectImageVerifier: DeepMocked<GuessObjectImageVerifier> =
    createMock<GuessObjectImageVerifier>();
  const guessObjectService: GuessObjectService = new GuessObjectService(
    guessObjectRepository,
    packRepository,
    worldLocationService,
    guessObjectImageVerifier,
  );

  return {
    guessObjectService,
    guessObjectRepository,
    packRepository,
    worldLocationService,
    guessObjectImageVerifier,
  };
}

describe('GuessObjectService queries', () => {
  describe('findBy', () => {
    it('delegates filtered queries', async () => {
      const {
        guessObjectService,
        guessObjectRepository,
      }: ReturnType<typeof buildGuessObjectService> = buildGuessObjectService();
      const guessObject: GuessObject = buildGuessObject();
      const filter: GuessObjectFilter = {
        ids: [guessObject.id],
        external_id: 'Q243',
      };
      guessObjectRepository.findBy.mockResolvedValue([guessObject]);

      await expect(guessObjectService.findBy(filter)).resolves.toEqual([
        guessObject,
      ]);
    });
  });

  describe('findShuffledGuessObjectsByGameConfig', () => {
    it('loads only the drawn objects among the configured packs', async () => {
      const {
        guessObjectService,
        guessObjectRepository,
      }: ReturnType<typeof buildGuessObjectService> = buildGuessObjectService();
      guessObjectRepository.findIdsBy.mockResolvedValue([
        guessObjectId('guess-1'),
        guessObjectId('guess-2'),
        guessObjectId('guess-3'),
      ]);
      guessObjectRepository.findFullBy.mockImplementation(
        async ({ ids }: GuessObjectFilter) =>
          (ids ?? []).map((id) => buildFullGuessObject({ id })),
      );
      const pack: Pack = buildPack();
      const gameConfig: GameConfig = buildGameConfig({
        packs: [pack],
        nbOfObjects: 2,
      });

      const result: FullGuessObject[] =
        await guessObjectService.findShuffledGuessObjectsByGameConfig(
          gameConfig,
        );

      expect(guessObjectRepository.findIdsBy).toHaveBeenCalledWith({
        packIds: [pack.id],
      });
      expect(guessObjectRepository.findFullBy).toHaveBeenCalledTimes(1);
      expect(
        guessObjectRepository.findFullBy.mock.calls[0]?.[0].ids,
      ).toHaveLength(2);
      expect(result).toHaveLength(2);
    });

    it('returns the drawn objects in draw order', async () => {
      const {
        guessObjectService,
        guessObjectRepository,
      }: ReturnType<typeof buildGuessObjectService> = buildGuessObjectService();
      guessObjectRepository.findIdsBy.mockResolvedValue([
        guessObjectId('guess-1'),
        guessObjectId('guess-2'),
        guessObjectId('guess-3'),
      ]);
      guessObjectRepository.findFullBy.mockResolvedValue([
        buildFullGuessObject({ id: 'guess-1' }),
        buildFullGuessObject({ id: 'guess-2' }),
        buildFullGuessObject({ id: 'guess-3' }),
      ]);
      jest.spyOn(Math, 'random').mockReturnValue(0);
      const gameConfig: GameConfig = buildGameConfig({ nbOfObjects: 3 });

      const result: FullGuessObject[] =
        await guessObjectService.findShuffledGuessObjectsByGameConfig(
          gameConfig,
        );

      expect(guessObjectRepository.findFullBy).toHaveBeenCalledWith({
        ids: ['guess-3', 'guess-1', 'guess-2'],
      });
      expect(result.map(({ id }) => id)).toEqual([
        'guess-3',
        'guess-1',
        'guess-2',
      ]);
    });

    it('returns no object without loading any when the packs are empty', async () => {
      const {
        guessObjectService,
        guessObjectRepository,
      }: ReturnType<typeof buildGuessObjectService> = buildGuessObjectService();
      guessObjectRepository.findIdsBy.mockResolvedValue([]);

      const result: FullGuessObject[] =
        await guessObjectService.findShuffledGuessObjectsByGameConfig(
          buildGameConfig(),
        );

      expect(result).toEqual([]);
      expect(guessObjectRepository.findFullBy).not.toHaveBeenCalled();
    });
  });
});

describe('GuessObjectService.create', () => {
  it('rejects an unknown world location', async () => {
    const {
      guessObjectService,
      worldLocationService,
    }: ReturnType<typeof buildGuessObjectService> = buildGuessObjectService();
    const createData: CreateGuessObject = {
      name: 'Eiffel Tower',
      world_location_id: worldLocationId('missing'),
    };
    worldLocationService.get.mockResolvedValue(null);

    await expect(guessObjectService.create(createData)).rejects.toMatchObject({
      response: { code: ErrorCode.BAD_REQUEST },
    });
  });

  it('returns the identifier of the object with the same name', async () => {
    const {
      guessObjectService,
      guessObjectRepository,
      worldLocationService,
    }: ReturnType<typeof buildGuessObjectService> = buildGuessObjectService();
    const id: GuessObjectId = guessObjectId('guess-1');
    const createData: CreateGuessObject = {
      name: 'Eiffel Tower',
      world_location_id: worldLocationId('location-1'),
    };
    worldLocationService.get.mockResolvedValue({
      id: worldLocationId('location-1'),
    });
    guessObjectRepository.findByName.mockResolvedValue(id);

    await expect(guessObjectService.create(createData)).resolves.toBe(id);
    expect(guessObjectRepository.findByName).toHaveBeenCalledWith(
      'Eiffel Tower',
    );
    expect(guessObjectRepository.create).not.toHaveBeenCalled();
    expect(guessObjectRepository.update).not.toHaveBeenCalled();
  });

  it('creates a missing object with its source', async () => {
    const {
      guessObjectService,
      guessObjectRepository,
      worldLocationService,
    }: ReturnType<typeof buildGuessObjectService> = buildGuessObjectService();
    const payload: CreateGuessObject = {
      name: 'Eiffel Tower',
      source: { provider: 'wikidata', external_id: 'Q243' },
      world_location_id: worldLocationId('location-1'),
    };
    worldLocationService.get.mockResolvedValue({
      id: payload.world_location_id,
    });
    guessObjectRepository.findByName.mockResolvedValue(null);
    guessObjectRepository.create.mockResolvedValue(guessObjectId('guess-1'));

    await guessObjectService.create(payload);

    expect(guessObjectRepository.create).toHaveBeenCalledWith(payload);
  });

  it('verifies the image before creating the object', async () => {
    const {
      guessObjectService,
      guessObjectRepository,
      worldLocationService,
      guessObjectImageVerifier,
    }: ReturnType<typeof buildGuessObjectService> = buildGuessObjectService();
    const payload: CreateGuessObject = {
      name: 'Marie Curie',
      image: 'https://upload.wikimedia.org/marie-curie.jpg',
      world_location_id: worldLocationId('location-1'),
    };
    worldLocationService.get.mockResolvedValue({
      id: payload.world_location_id,
    });
    guessObjectRepository.findByName.mockResolvedValue(null);
    guessObjectRepository.create.mockResolvedValue(guessObjectId('guess-1'));

    await guessObjectService.create(payload);

    expect(guessObjectImageVerifier.verify).toHaveBeenCalledWith(
      'https://upload.wikimedia.org/marie-curie.jpg',
    );
  });

  it('does not create the object when its image is rejected', async () => {
    const {
      guessObjectService,
      guessObjectRepository,
      guessObjectImageVerifier,
    }: ReturnType<typeof buildGuessObjectService> = buildGuessObjectService();
    const payload: CreateGuessObject = {
      name: 'Marie Curie',
      image: 'https://upload.wikimedia.org/marie-curie.jpg',
      world_location_id: worldLocationId('location-1'),
    };
    const imageTooLarge: BadRequestException = new BadRequestException({
      code: ErrorCode.GUESS_OBJECTS_IMAGE_TOO_LARGE,
    });
    guessObjectRepository.findByName.mockResolvedValue(null);
    guessObjectImageVerifier.verify.mockRejectedValue(imageTooLarge);

    await expect(guessObjectService.create(payload)).rejects.toBe(
      imageTooLarge,
    );
    expect(guessObjectRepository.create).not.toHaveBeenCalled();
  });

  it('does not verify the image of an object with the same name', async () => {
    const {
      guessObjectService,
      guessObjectRepository,
      worldLocationService,
      guessObjectImageVerifier,
    }: ReturnType<typeof buildGuessObjectService> = buildGuessObjectService();
    const id: GuessObjectId = guessObjectId('guess-1');
    const payload: CreateGuessObject = {
      name: 'Marie Curie',
      image: 'https://upload.wikimedia.org/marie-curie.jpg',
      world_location_id: worldLocationId('location-1'),
    };
    worldLocationService.get.mockResolvedValue({
      id: payload.world_location_id,
    });
    guessObjectRepository.findByName.mockResolvedValue(id);

    await expect(guessObjectService.create(payload)).resolves.toBe(id);
    expect(guessObjectImageVerifier.verify).not.toHaveBeenCalled();
  });

  it('creates an object without image without verifying it', async () => {
    const {
      guessObjectService,
      guessObjectRepository,
      worldLocationService,
      guessObjectImageVerifier,
    }: ReturnType<typeof buildGuessObjectService> = buildGuessObjectService();
    const payload: CreateGuessObject = {
      name: 'Eiffel Tower',
      world_location_id: worldLocationId('location-1'),
    };
    worldLocationService.get.mockResolvedValue({
      id: payload.world_location_id,
    });
    guessObjectRepository.findByName.mockResolvedValue(null);
    guessObjectRepository.create.mockResolvedValue(guessObjectId('guess-1'));

    await guessObjectService.create(payload);

    expect(guessObjectImageVerifier.verify).not.toHaveBeenCalled();
  });
});

describe('GuessObjectService.update', () => {
  it('verifies a changed image before updating the object', async () => {
    const {
      guessObjectService,
      guessObjectRepository,
      guessObjectImageVerifier,
    }: ReturnType<typeof buildGuessObjectService> = buildGuessObjectService();
    const guessObject: GuessObject = buildGuessObject({
      image: 'https://upload.wikimedia.org/old-portrait.jpg',
    });
    guessObjectRepository.findBy.mockResolvedValue([guessObject]);
    guessObjectRepository.update.mockResolvedValue(guessObject.id);

    await guessObjectService.update(guessObject.id, {
      image: 'https://upload.wikimedia.org/new-portrait.jpg',
    });

    expect(guessObjectImageVerifier.verify).toHaveBeenCalledWith(
      'https://upload.wikimedia.org/new-portrait.jpg',
    );
    expect(guessObjectRepository.update).toHaveBeenCalledWith(guessObject.id, {
      image: 'https://upload.wikimedia.org/new-portrait.jpg',
    });
  });

  it('does not update the object when its new image is rejected', async () => {
    const {
      guessObjectService,
      guessObjectRepository,
      guessObjectImageVerifier,
    }: ReturnType<typeof buildGuessObjectService> = buildGuessObjectService();
    const guessObject: GuessObject = buildGuessObject({
      image: 'https://upload.wikimedia.org/old-portrait.jpg',
    });
    const imageUnreachable: BadRequestException = new BadRequestException({
      code: ErrorCode.GUESS_OBJECTS_IMAGE_UNREACHABLE,
    });
    guessObjectRepository.findBy.mockResolvedValue([guessObject]);
    guessObjectImageVerifier.verify.mockRejectedValue(imageUnreachable);

    await expect(
      guessObjectService.update(guessObject.id, {
        image: 'https://upload.wikimedia.org/new-portrait.jpg',
      }),
    ).rejects.toBe(imageUnreachable);
    expect(guessObjectRepository.update).not.toHaveBeenCalled();
  });

  it('updates an object keeping its image without verifying it', async () => {
    const {
      guessObjectService,
      guessObjectRepository,
      guessObjectImageVerifier,
    }: ReturnType<typeof buildGuessObjectService> = buildGuessObjectService();
    const guessObject: GuessObject = buildGuessObject({
      image: 'https://upload.wikimedia.org/heavy-portrait.jpg',
    });
    guessObjectRepository.findBy.mockResolvedValue([guessObject]);
    guessObjectRepository.update.mockResolvedValue(guessObject.id);

    await guessObjectService.update(guessObject.id, {
      name: 'Marie Curie',
      image: 'https://upload.wikimedia.org/heavy-portrait.jpg',
    });

    expect(guessObjectImageVerifier.verify).not.toHaveBeenCalled();
    expect(guessObjectRepository.update).toHaveBeenCalledWith(guessObject.id, {
      name: 'Marie Curie',
      image: 'https://upload.wikimedia.org/heavy-portrait.jpg',
    });
  });
});

describe('GuessObjectService.delete', () => {
  it('rejects a missing object', async () => {
    const {
      guessObjectService,
      guessObjectRepository,
    }: ReturnType<typeof buildGuessObjectService> = buildGuessObjectService();
    guessObjectRepository.findBy.mockResolvedValue([]);

    await expect(
      guessObjectService.delete(guessObjectId('missing')),
    ).rejects.toMatchObject({
      response: { code: ErrorCode.GUESS_OBJECTS_NOT_FOUND },
    });
  });

  it('rejects an object assigned to a pack', async () => {
    const {
      guessObjectService,
      guessObjectRepository,
      packRepository,
    }: ReturnType<typeof buildGuessObjectService> = buildGuessObjectService();
    const guessObject: GuessObject = buildGuessObject();
    guessObjectRepository.findBy.mockResolvedValue([guessObject]);
    packRepository.countByGuessObjectId.mockResolvedValue(1);

    await expect(
      guessObjectService.delete(guessObjectId('guess-1')),
    ).rejects.toMatchObject({ response: { code: ErrorCode.BAD_REQUEST } });
  });

  it('deletes an orphaned location after the object', async () => {
    const {
      guessObjectService,
      guessObjectRepository,
      packRepository,
      worldLocationService,
    }: ReturnType<typeof buildGuessObjectService> = buildGuessObjectService();
    const guessObject: GuessObject = buildGuessObject();
    guessObjectRepository.findBy.mockResolvedValue([guessObject]);
    packRepository.countByGuessObjectId.mockResolvedValue(0);
    guessObjectRepository.countByWorldLocationId.mockResolvedValue(0);

    await guessObjectService.delete(guessObject.id);

    expect(worldLocationService.delete).toHaveBeenCalledWith(
      guessObject.world_location_preview.id,
    );
  });
});

describe('GuessObjectService.searchDraftByName', () => {
  it('delegates the search', async () => {
    const {
      guessObjectService,
      guessObjectRepository,
    }: ReturnType<typeof buildGuessObjectService> = buildGuessObjectService();
    const draft: GuessObjectDraft = buildGuessObjectDraft();
    guessObjectRepository.searchDraftByName.mockResolvedValue([draft]);

    await expect(
      guessObjectService.searchDraftByName('tower'),
    ).resolves.toEqual([draft]);
  });
});
