import type {
  CatalogSection,
  FullGuessObject,
  FullPack,
  GuessObject,
  GuessObjectId,
  PackId,
} from '@cityborn/api';
import { createGuess, guessObjectCenter } from '@cityborn/core';
import { Test, type TestingModule } from '@nestjs/testing';
import { seedDatabase } from '../../prisma/seed/seed-database';
import { verifyPassword } from '../../src/auth/password-hashing';
import { PrismaCatalogSectionRepository } from '../../src/catalog-section/repositories/prisma-catalog-section.repository';
import { PrismaGuessObjectRepository } from '../../src/guess-object/repositories/prisma-guess-object.repository';
import { PrismaPackRepository } from '../../src/pack/repositories/prisma-pack.repository';
import { PrismaClsModule } from '../../src/prisma/prisma-cls.module';
import { createTestInfrastructure } from '../support/infrastructure';

type SeededAccount = {
  username: string;
  role: string;
  isVerified: boolean;
  password: string | null;
};

type SeededTheme = {
  id: string;
  name: string;
};

type RecordCounts = {
  userCount: number;
  themeCount: number;
  packCount: number;
  guessObjectCount: number;
  worldLocationCount: number;
  geometryCount: number;
  catalogSectionCount: number;
  catalogSectionPackCount: number;
};

describe('seedDatabase', () => {
  const infrastructure: ReturnType<typeof createTestInfrastructure> =
    createTestInfrastructure();
  const { prisma }: typeof infrastructure = infrastructure;
  let module: TestingModule;
  let packRepository: PrismaPackRepository;
  let guessObjectRepository: PrismaGuessObjectRepository;
  let catalogSectionRepository: PrismaCatalogSectionRepository;

  async function countRecords(): Promise<RecordCounts> {
    const [
      userCount,
      themeCount,
      packCount,
      guessObjectCount,
      worldLocationCount,
      geometryCount,
      catalogSectionCount,
      catalogSectionPackCount,
    ]: number[] = await Promise.all([
      prisma.user.count(),
      prisma.theme.count(),
      prisma.pack.count(),
      prisma.guessObject.count(),
      prisma.worldLocation.count(),
      prisma.worldLocationGeometry.count(),
      prisma.catalogSection.count(),
      prisma.catalogSectionPack.count(),
    ]);
    return {
      userCount,
      themeCount,
      packCount,
      guessObjectCount,
      worldLocationCount,
      geometryCount,
      catalogSectionCount,
      catalogSectionPackCount,
    };
  }

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [PrismaClsModule],
      providers: [
        PrismaPackRepository,
        PrismaGuessObjectRepository,
        PrismaCatalogSectionRepository,
      ],
    }).compile();
    await module.init();
    packRepository = module.get(PrismaPackRepository);
    guessObjectRepository = module.get(PrismaGuessObjectRepository);
    catalogSectionRepository = module.get(PrismaCatalogSectionRepository);
  });

  afterAll(async () => {
    await module?.close();
    await infrastructure.close();
  });

  it('creates verified admin and player accounts with the seed password', async () => {
    await seedDatabase(prisma);

    const accounts: SeededAccount[] = await prisma.user.findMany({
      select: { username: true, role: true, isVerified: true, password: true },
      orderBy: { username: 'asc' },
    });
    const passwordMatches: boolean[] = await Promise.all(
      accounts.map((account: SeededAccount) =>
        verifyPassword({
          password: 'Password123',
          passwordHash: account.password ?? '',
        }),
      ),
    );
    expect(
      accounts.map(({ username, role, isVerified }: SeededAccount) => ({
        username,
        role,
        isVerified,
      })),
    ).toEqual([
      { username: 'admin', role: 'admin', isVerified: true },
      { username: 'player', role: 'player', isVerified: true },
    ]);
    expect(passwordMatches).toEqual([true, true]);
  });

  it('gives each theme at least one published pack', async () => {
    await seedDatabase(prisma);

    const themes: SeededTheme[] = await prisma.theme.findMany({
      select: { id: true, name: true },
    });
    const packs: FullPack[] = await packRepository.findFullBy({
      isPublished: true,
    });
    const publishedThemeIds: Set<string> = new Set(
      packs.map((pack: FullPack) => pack.themeId),
    );
    expect(themes).toHaveLength(4);
    expect(
      themes
        .filter(({ id }: SeededTheme) => !publishedThemeIds.has(id))
        .map(({ name }: SeededTheme) => name),
    ).toEqual([]);
  });

  it('gives each published pack an image and a personality, and shares a personality between packs', async () => {
    await seedDatabase(prisma);

    const packs: FullPack[] = await packRepository.findFullBy({
      isPublished: true,
    });
    const personalityIds: GuessObjectId[] = packs.flatMap((pack: FullPack) =>
      pack.guessObjects.map((guessObject: GuessObject) => guessObject.id),
    );
    expect(
      packs
        .filter((pack: FullPack) => !pack.image || !pack.guessObjects.length)
        .map((pack: FullPack) => pack.name),
    ).toEqual([]);
    expect(new Set(personalityIds).size).toBeLessThan(personalityIds.length);
  });

  it('covers an unpublished pack without image and a shared birthplace', async () => {
    await seedDatabase(prisma);

    const packs: FullPack[] = await packRepository.findFullBy({});
    const birthplaceCount: number = await prisma.worldLocation.count();
    const guessObjectCount: number = await prisma.guessObject.count();
    expect(
      packs.some((pack: FullPack) => !pack.isPublished && !pack.image),
    ).toBe(true);
    expect(birthplaceCount).toBeLessThan(guessObjectCount);
  });

  it('lets a guess at the birthplace center win for every personality', async () => {
    await seedDatabase(prisma);
    const packs: FullPack[] = await packRepository.findFullBy({});
    const packIds: PackId[] = packs.map((pack: FullPack) => pack.id);

    const guessObjects: FullGuessObject[] =
      await guessObjectRepository.findFullBy({ packIds });

    expect(guessObjects).toHaveLength(await prisma.guessObject.count());
    expect(
      guessObjects
        .filter(
          (guessObject: FullGuessObject) =>
            !createGuess(guessObject, guessObjectCenter(guessObject)).win,
        )
        .map((guessObject: FullGuessObject) => guessObject.name),
    ).toEqual([]);
  });

  it('keeps a single copy of each record when run twice', async () => {
    await seedDatabase(prisma);
    const countsAfterFirstRun: RecordCounts = await countRecords();

    await seedDatabase(prisma);

    expect(await countRecords()).toEqual(countsAfterFirstRun);
  });

  it('lists the home and theme sections that hold a published pack', async () => {
    await seedDatabase(prisma);
    const themes: SeededTheme[] = await prisma.theme.findMany({
      select: { id: true, name: true },
    });
    const themeNames: Map<string, string> = new Map(
      themes.map(({ id, name }: SeededTheme) => [id, name]),
    );

    const sections: CatalogSection[] =
      await catalogSectionRepository.findPlayable();

    expect(
      sections
        .map(
          ({ name, themeId }: CatalogSection) =>
            `${themeId === null ? 'Accueil' : themeNames.get(themeId)} / ${name}`,
        )
        .sort(),
    ).toEqual([
      'Accueil / Parties rapides',
      'Accueil / À la une',
      'Musique / Les incontournables',
      'Sport / Grands rendez-vous',
      'Sport / Sports mécaniques',
    ]);
  });
});
