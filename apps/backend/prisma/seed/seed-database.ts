import {
  type CreateUser,
  CreateUserSchema,
  type ThemeIcon,
  ThemeIconSchema,
} from '@cityborn/api';
import type { Prisma, PrismaClient, UserRole } from '@prisma/client';
import { hashPassword } from '../../src/auth/password-hashing';
import { defaultThemeIcon } from '../../src/theme/default-theme';

type Position = [number, number];

type BoundingBox = {
  west: number;
  south: number;
  east: number;
  north: number;
};

type SeedWorldLocation = {
  osmRelationId: string;
  name: string;
  displayName: string;
  centroid: Position;
  boundingBox: BoundingBox;
};

type SeedPersonality = {
  name: string;
  shortDescription: string;
  description: string;
  wikidataId: string;
  image: string;
  birthplace: SeedWorldLocation;
};

type SeedTheme = {
  name: string;
  icon: ThemeIcon;
};

type SeedPack = {
  id: string;
  name: string;
  description: string;
  image: string | null;
  isPublished: boolean;
  theme: SeedTheme;
  personalities: SeedPersonality[];
};

type SeedCatalogSection = {
  id: string;
  name: string;
  position: number;
  theme: SeedTheme | null;
  packs: SeedPack[];
};

type SeedUser = {
  username: string;
  email: string;
  role: UserRole;
};

const SEED_PASSWORD: string = 'Password123';

const PACK_VISUALS_URL: string =
  'https://be4266f03f1e.blob.upstash.io/Cityborn%20visuels%20packs';

const SPORT: SeedTheme = {
  name: 'Sport',
  icon: ThemeIconSchema.parse({
    name: 'ic:baseline-sports-soccer',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24"><path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10s10-4.48 10-10S17.52 2 12 2m1 3.3l1.35-.95a8 8 0 0 1 4.38 3.34l-.39 1.34l-1.35.46L13 6.7zm-3.35-.95L11 5.3v1.4L7.01 9.49l-1.35-.46l-.39-1.34a8.1 8.1 0 0 1 4.38-3.34M7.08 17.11l-1.14.1A7.94 7.94 0 0 1 4 12c0-.12.01-.23.02-.35l1-.73l1.38.48l1.46 4.34zm7.42 2.48c-.79.26-1.63.41-2.5.41s-1.71-.15-2.5-.41l-.69-1.49l.64-1.1h5.11l.64 1.11zM14.27 15H9.73l-1.35-4.02L12 8.44l3.63 2.54zm3.79 2.21l-1.14-.1l-.79-1.37l1.46-4.34l1.39-.47l1 .73c.01.11.02.22.02.34c0 1.99-.73 3.81-1.94 5.21"/></svg>',
  }),
};

const ENTERTAINMENT: SeedTheme = {
  name: 'Divertissement',
  icon: defaultThemeIcon,
};

const EDUCATION: SeedTheme = {
  name: 'Éducation',
  icon: ThemeIconSchema.parse({
    name: 'ic:baseline-school',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24"><path fill="currentColor" d="M5 13.18v4L12 21l7-3.82v-4L12 17zM12 3L1 9l11 6l9-4.91V17h2V9z"/></svg>',
  }),
};

const MUSIC: SeedTheme = {
  name: 'Musique',
  icon: ThemeIconSchema.parse({
    name: 'ic:baseline-music-note',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24"><path fill="currentColor" d="M12 3v10.55c-.59-.34-1.27-.55-2-.55c-2.21 0-4 1.79-4 4s1.79 4 4 4s4-1.79 4-4V7h4V3z"/></svg>',
  }),
};

const SEED_THEMES: SeedTheme[] = [SPORT, ENTERTAINMENT, EDUCATION, MUSIC];

const PARIS: SeedWorldLocation = {
  osmRelationId: '7444',
  name: 'Paris',
  displayName: 'Paris, Île-de-France, France',
  centroid: [48.8566, 2.3522],
  boundingBox: { west: 2.224, south: 48.815, east: 2.47, north: 48.902 },
};

const TRAPPES: SeedWorldLocation = {
  osmRelationId: '49540',
  name: 'Trappes',
  displayName: 'Trappes, Yvelines, France',
  centroid: [48.7761, 1.9988],
  boundingBox: { west: 1.969, south: 48.748, east: 2.024, north: 48.8 },
};

const SEVRES: SeedWorldLocation = {
  osmRelationId: '31340',
  name: 'Sèvres',
  displayName: 'Sèvres, Hauts-de-Seine, France',
  centroid: [48.8247, 2.2127],
  boundingBox: { west: 2.179, south: 48.809, east: 2.233, north: 48.835 },
};

const ALENCON: SeedWorldLocation = {
  osmRelationId: '553607',
  name: 'Alençon',
  displayName: 'Alençon, Orne, France',
  centroid: [48.4312, 0.0911],
  boundingBox: { west: 0.062, south: 48.41, east: 0.123, north: 48.452 },
};

const MARSEILLE: SeedWorldLocation = {
  osmRelationId: '76469',
  name: 'Marseille',
  displayName: 'Marseille, Bouches-du-Rhône, France',
  centroid: [43.2964, 5.3778],
  boundingBox: { west: 5.229, south: 43.17, east: 5.532, north: 43.391 },
};

const AJACCIO: SeedWorldLocation = {
  osmRelationId: '73283',
  name: 'Ajaccio',
  displayName: 'Ajaccio, Corse-du-Sud, France',
  centroid: [41.9264, 8.7376],
  boundingBox: { west: 8.586, south: 41.874, east: 8.826, north: 41.977 },
};

const BESANCON: SeedWorldLocation = {
  osmRelationId: '103599',
  name: 'Besançon',
  displayName: 'Besançon, Doubs, France',
  centroid: [47.238, 6.0244],
  boundingBox: { west: 5.941, south: 47.201, east: 6.084, north: 47.32 },
};

const ROUEN: SeedWorldLocation = {
  osmRelationId: '75628',
  name: 'Rouen',
  displayName: 'Rouen, Seine-Maritime, France',
  centroid: [49.4405, 1.094],
  boundingBox: { west: 1.03, south: 49.417, east: 1.152, north: 49.465 },
};

const YFFINIAC: SeedWorldLocation = {
  osmRelationId: '357886',
  name: 'Yffiniac',
  displayName: "Yffiniac, Côtes-d'Armor, France",
  centroid: [48.4847, -2.6769],
  boundingBox: { west: -2.729, south: 48.447, east: -2.643, north: 48.492 },
};

const SAINT_AMAND_MONTROND: SeedWorldLocation = {
  osmRelationId: '546984',
  name: 'Saint-Amand-Montrond',
  displayName: 'Saint-Amand-Montrond, Cher, France',
  centroid: [46.7227, 2.5047],
  boundingBox: { west: 2.465, south: 46.702, east: 2.568, north: 46.745 },
};

const MONTE_CARLO: SeedWorldLocation = {
  osmRelationId: '5986438',
  name: 'Monte-Carlo',
  displayName: 'Monte-Carlo, Monaco',
  centroid: [43.7403, 7.4266],
  boundingBox: { west: 7.419, south: 43.737, east: 7.431, north: 43.746 },
};

const STEVENAGE: SeedWorldLocation = {
  osmRelationId: '2684172',
  name: 'Stevenage',
  displayName: 'Stevenage, Angleterre, Royaume-Uni',
  centroid: [51.9017, -0.2027],
  boundingBox: { west: -0.234, south: 51.869, east: -0.147, north: 51.932 },
};

const MANACOR: SeedWorldLocation = {
  osmRelationId: '342599',
  name: 'Manacor',
  displayName: 'Manacor, Îles Baléares, Espagne',
  centroid: [39.5696, 3.2106],
  boundingBox: { west: 3.123, south: 39.439, east: 3.376, north: 39.679 },
};

const WARSAW: SeedWorldLocation = {
  osmRelationId: '336075',
  name: 'Varsovie',
  displayName: 'Varsovie, Mazovie, Pologne',
  centroid: [52.232, 21.0067],
  boundingBox: { west: 20.852, south: 52.098, east: 21.271, north: 52.368 },
};

const SAGINAW: SeedWorldLocation = {
  osmRelationId: '134509',
  name: 'Saginaw',
  displayName: 'Saginaw, Michigan, États-Unis',
  centroid: [43.42, -83.949],
  boundingBox: { west: -83.996, south: 43.38, east: -83.902, north: 43.47 },
};

const ORELSAN: SeedPersonality = {
  name: 'Orelsan',
  shortDescription: 'Rappeur français',
  description: 'Rappeur, acteur et réalisateur français.',
  wikidataId: 'Q2813374',
  image:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/4/43/Orelsan_Deauville_2019.jpg/500px-Orelsan_Deauville_2019.jpg',
  birthplace: ALENCON,
};

const BEST_OF_CINEMA_AND_ENTERTAINMENT: SeedPack = {
  id: '5eed0000-0000-4000-8000-000000000001',
  name: 'Best of Ciné & Divertissement',
  description: 'Les visages incontournables du cinéma et du divertissement.',
  image: `${PACK_VISUALS_URL}/best-of-cine-divertissement.webp`,
  isPublished: true,
  theme: ENTERTAINMENT,
  personalities: [
    {
      name: 'Marion Cotillard',
      shortDescription: 'Actrice française',
      description: 'Actrice française, Oscar de la meilleure actrice.',
      wikidataId: 'Q8927',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Marion_Cotillard-1061_%28cropped%29.jpg/500px-Marion_Cotillard-1061_%28cropped%29.jpg',
      birthplace: PARIS,
    },
    {
      name: 'Omar Sy',
      shortDescription: 'Acteur français',
      description: 'Acteur et humoriste français, César du meilleur acteur.',
      wikidataId: 'Q357387',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Omar_Sy_avp_Samba_2014.jpg/500px-Omar_Sy_avp_Samba_2014.jpg',
      birthplace: TRAPPES,
    },
    ORELSAN,
  ],
};

const BEST_OF_EDUCATION: SeedPack = {
  id: '5eed0000-0000-4000-8000-000000000002',
  name: 'Best of Éducation',
  description:
    "Les grandes figures de l'histoire, des sciences et des lettres.",
  image: `${PACK_VISUALS_URL}/best-of-education.webp`,
  isPublished: true,
  theme: EDUCATION,
  personalities: [
    {
      name: 'Marie Curie',
      shortDescription: 'Physicienne et chimiste',
      description: 'Physicienne et chimiste, deux fois prix Nobel.',
      wikidataId: 'Q7186',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/Marie_Curie_%281900%29_%28cropped%29.jpg/500px-Marie_Curie_%281900%29_%28cropped%29.jpg',
      birthplace: WARSAW,
    },
    {
      name: 'Victor Hugo',
      shortDescription: 'Écrivain français',
      description: 'Poète, dramaturge et romancier français.',
      wikidataId: 'Q535',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e6/Victor_Hugo_by_%C3%89tienne_Carjat_1876_-_full.jpg/500px-Victor_Hugo_by_%C3%89tienne_Carjat_1876_-_full.jpg',
      birthplace: BESANCON,
    },
    {
      name: 'Napoléon Bonaparte',
      shortDescription: 'Empereur des Français',
      description: 'Général puis empereur des Français.',
      wikidataId: 'Q517',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/Jacques-Louis_David_-_The_Emperor_Napoleon_in_His_Study_at_the_Tuileries_-_Google_Art_Project.jpg/500px-Jacques-Louis_David_-_The_Emperor_Napoleon_in_His_Study_at_the_Tuileries_-_Google_Art_Project.jpg',
      birthplace: AJACCIO,
    },
  ],
};

const RAP: SeedPack = {
  id: '5eed0000-0000-4000-8000-000000000003',
  name: 'Rap',
  description: 'Les voix du rap français.',
  image: `${PACK_VISUALS_URL}/rap.webp`,
  isPublished: true,
  theme: MUSIC,
  personalities: [
    {
      name: 'Booba',
      shortDescription: 'Rappeur français',
      description: 'Rappeur et producteur français.',
      wikidataId: 'Q642477',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/Booba_15%C3%A8me_%C3%A9dition_du_FEMUA_-_05.jpg/500px-Booba_15%C3%A8me_%C3%A9dition_du_FEMUA_-_05.jpg',
      birthplace: SEVRES,
    },
    ORELSAN,
    {
      name: 'Jul',
      shortDescription: 'Rappeur français',
      description: 'Rappeur et chanteur marseillais.',
      wikidataId: 'Q16730480',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/0/08/JUL_-_Julien_Mari_2018.jpg',
      birthplace: MARSEILLE,
    },
  ],
};

const FORMULA_ONE: SeedPack = {
  id: '5eed0000-0000-4000-8000-000000000004',
  name: 'Formule 1',
  description: 'Les pilotes stars de la Formule 1.',
  image: `${PACK_VISUALS_URL}/formule-1.webp`,
  isPublished: true,
  theme: SPORT,
  personalities: [
    {
      name: 'Lewis Hamilton',
      shortDescription: 'Pilote britannique',
      description:
        'Pilote automobile britannique, sept fois champion du monde.',
      wikidataId: 'Q9673',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ac/Lewis_Hamilton_2022_S%C3%A3o_Paulo_Grand_Prix_%2852498120773%29_%28cropped%29.jpg/500px-Lewis_Hamilton_2022_S%C3%A3o_Paulo_Grand_Prix_%2852498120773%29_%28cropped%29.jpg',
      birthplace: STEVENAGE,
    },
    {
      name: 'Charles Leclerc',
      shortDescription: 'Pilote monégasque',
      description: 'Pilote automobile monégasque de Formule 1.',
      wikidataId: 'Q17541912',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/2024-08-25_Motorsport%2C_Formel_1%2C_Gro%C3%9Fer_Preis_der_Niederlande_2024_STP_3978_by_Stepro_%28cropped2%29.jpg/500px-2024-08-25_Motorsport%2C_Formel_1%2C_Gro%C3%9Fer_Preis_der_Niederlande_2024_STP_3978_by_Stepro_%28cropped2%29.jpg',
      birthplace: MONTE_CARLO,
    },
    {
      name: 'Pierre Gasly',
      shortDescription: 'Pilote français',
      description:
        "Pilote automobile français, vainqueur du Grand Prix d'Italie 2020.",
      wikidataId: 'Q11816647',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/2019_Formula_One_tests_Barcelona%2C_Gasly_%2847200027932%29.jpg/500px-2019_Formula_One_tests_Barcelona%2C_Gasly_%2847200027932%29.jpg',
      birthplace: ROUEN,
    },
  ],
};

const US_OPEN: SeedPack = {
  id: '5eed0000-0000-4000-8000-000000000005',
  name: 'US Open',
  description: 'Les stars des courts de Flushing Meadows.',
  image: `${PACK_VISUALS_URL}/us-open.webp`,
  isPublished: true,
  theme: SPORT,
  personalities: [
    {
      name: 'Serena Williams',
      shortDescription: 'Joueuse de tennis américaine',
      description:
        "Joueuse de tennis américaine, six fois vainqueure de l'US Open.",
      wikidataId: 'Q11459',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Serena_Williams_at_2013_US_Open.jpg/500px-Serena_Williams_at_2013_US_Open.jpg',
      birthplace: SAGINAW,
    },
    {
      name: 'Rafael Nadal',
      shortDescription: 'Joueur de tennis espagnol',
      description:
        "Joueur de tennis espagnol, quatre fois vainqueur de l'US Open.",
      wikidataId: 'Q10132',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/Rafael_Nadal_en_2024_%28cropped%29.jpg/500px-Rafael_Nadal_en_2024_%28cropped%29.jpg',
      birthplace: MANACOR,
    },
    {
      name: 'Gaël Monfils',
      shortDescription: 'Joueur de tennis français',
      description: 'Joueur de tennis français, ancien numéro 6 mondial.',
      wikidataId: 'Q186429',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/Monfils_RG19_%2813%29_%2848199149362%29.jpg/500px-Monfils_RG19_%2813%29_%2848199149362%29.jpg',
      birthplace: PARIS,
    },
  ],
};

const TOUR_DE_FRANCE: SeedPack = {
  id: '5eed0000-0000-4000-8000-000000000006',
  name: 'Tour de France',
  description: 'Les légendes de la Grande Boucle.',
  image: `${PACK_VISUALS_URL}/tour-de-france.webp`,
  isPublished: true,
  theme: SPORT,
  personalities: [
    {
      name: 'Bernard Hinault',
      shortDescription: 'Coureur cycliste français',
      description:
        'Coureur cycliste français, cinq fois vainqueur du Tour de France.',
      wikidataId: 'Q109255',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/Bernard_Hinault_-_Crit%C3%A9rium_du_Dauphin%C3%A9_2012_-_Prologue_%282%29.jpg/500px-Bernard_Hinault_-_Crit%C3%A9rium_du_Dauphin%C3%A9_2012_-_Prologue_%282%29.jpg',
      birthplace: YFFINIAC,
    },
    {
      name: 'Julian Alaphilippe',
      shortDescription: 'Coureur cycliste français',
      description: 'Coureur cycliste français, double champion du monde.',
      wikidataId: 'Q3189071',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/2018_Tour_of_Britain_stage_3_-_stage_winner_Julian_Alaphilippe_%28cropped%29.JPG/500px-2018_Tour_of_Britain_stage_3_-_stage_winner_Julian_Alaphilippe_%28cropped%29.JPG',
      birthplace: SAINT_AMAND_MONTROND,
    },
  ],
};

const FOOTBALL: SeedPack = {
  id: '5eed0000-0000-4000-8000-000000000007',
  name: 'Football',
  description: 'Les stars du ballon rond.',
  image: null,
  isPublished: false,
  theme: SPORT,
  personalities: [
    {
      name: 'Zinédine Zidane',
      shortDescription: 'Footballeur français',
      description: 'Footballeur puis entraîneur français, champion du monde.',
      wikidataId: 'Q1835',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Zinedine_Zidane_by_Tasnim_03.jpg/500px-Zinedine_Zidane_by_Tasnim_03.jpg',
      birthplace: MARSEILLE,
    },
    {
      name: 'Kylian Mbappé',
      shortDescription: 'Footballeur français',
      description: 'Footballeur français, champion du monde.',
      wikidataId: 'Q21621995',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/Kylian_Mbappe_France_v_Senegal_16_June_2026-391_%28cropped%29.jpg/500px-Kylian_Mbappe_France_v_Senegal_16_June_2026-391_%28cropped%29.jpg',
      birthplace: PARIS,
    },
  ],
};

const SEED_PACKS: SeedPack[] = [
  BEST_OF_CINEMA_AND_ENTERTAINMENT,
  BEST_OF_EDUCATION,
  RAP,
  FORMULA_ONE,
  US_OPEN,
  TOUR_DE_FRANCE,
  FOOTBALL,
];

const SEED_CATALOG_SECTIONS: SeedCatalogSection[] = [
  {
    id: '5eed0000-0000-4000-8000-000000000101',
    name: 'À la une',
    position: 1,
    theme: null,
    packs: [BEST_OF_CINEMA_AND_ENTERTAINMENT, RAP, TOUR_DE_FRANCE],
  },
  {
    id: '5eed0000-0000-4000-8000-000000000102',
    name: 'Parties rapides',
    position: 2,
    theme: null,
    packs: [BEST_OF_EDUCATION, FORMULA_ONE, US_OPEN],
  },
  {
    id: '5eed0000-0000-4000-8000-000000000103',
    name: 'Bientôt disponible',
    position: 3,
    theme: null,
    packs: [FOOTBALL],
  },
  {
    id: '5eed0000-0000-4000-8000-000000000104',
    name: 'Grands rendez-vous',
    position: 0,
    theme: SPORT,
    packs: [TOUR_DE_FRANCE, US_OPEN],
  },
  {
    id: '5eed0000-0000-4000-8000-000000000105',
    name: 'Sports mécaniques',
    position: 1,
    theme: SPORT,
    packs: [FORMULA_ONE],
  },
  {
    id: '5eed0000-0000-4000-8000-000000000106',
    name: 'Les incontournables',
    position: 0,
    theme: MUSIC,
    packs: [RAP],
  },
];

const SEED_USERS: SeedUser[] = [
  { username: 'admin', email: 'admin@cityborn.test', role: 'admin' },
  { username: 'player', email: 'player@cityborn.test', role: 'player' },
];

function toPolygon({
  west,
  south,
  east,
  north,
}: BoundingBox): Prisma.InputJsonObject {
  const ring: Position[] = [
    [west, south],
    [east, south],
    [east, north],
    [west, north],
    [west, south],
  ];
  return { type: 'Polygon', coordinates: [ring] };
}

async function seedWorldLocation({
  tx,
  location,
}: {
  tx: Prisma.TransactionClient;
  location: SeedWorldLocation;
}): Promise<void> {
  const geometry: Prisma.InputJsonObject = toPolygon(location.boundingBox);
  const fields: Prisma.WorldLocationCreateInput = {
    osm_type: 'relation',
    external_id: location.osmRelationId,
    name: location.name,
    display_name: location.displayName,
    addresstype: 'city',
    centroid: location.centroid,
    source: { provider: 'nominatim', external_id: location.osmRelationId },
  };
  await tx.worldLocation.upsert({
    where: {
      osm_type_external_id: {
        osm_type: 'relation',
        external_id: location.osmRelationId,
      },
    },
    create: { ...fields, geometry: { create: { data: geometry } } },
    update: {
      ...fields,
      geometry: {
        upsert: { create: { data: geometry }, update: { data: geometry } },
      },
    },
  });
}

async function seedPersonality({
  tx,
  personality,
}: {
  tx: Prisma.TransactionClient;
  personality: SeedPersonality;
}): Promise<void> {
  const fields: Prisma.GuessObjectCreateInput = {
    name: personality.name,
    short_description: personality.shortDescription,
    description: personality.description,
    image: personality.image,
    source: { provider: 'wikidata', external_id: personality.wikidataId },
    world_location: {
      connect: {
        osm_type_external_id: {
          osm_type: 'relation',
          external_id: personality.birthplace.osmRelationId,
        },
      },
    },
  };
  await tx.guessObject.upsert({
    where: { name: personality.name },
    create: fields,
    update: fields,
  });
}

async function seedPack({
  tx,
  pack,
  themeId,
}: {
  tx: Prisma.TransactionClient;
  pack: SeedPack;
  themeId: string;
}): Promise<void> {
  const guessObjects: { name: string }[] = pack.personalities.map(
    ({ name }: SeedPersonality) => ({ name }),
  );
  const fields: Prisma.PackUncheckedCreateInput = {
    name: pack.name,
    description: pack.description,
    image: pack.image,
    isPublished: pack.isPublished,
    themeId,
  };
  await tx.pack.upsert({
    where: { id: pack.id },
    create: { ...fields, id: pack.id, guessObjects: { connect: guessObjects } },
    update: { ...fields, guessObjects: { set: guessObjects } },
  });
}

async function seedCatalogSection({
  tx,
  section,
  themeId,
}: {
  tx: Prisma.TransactionClient;
  section: SeedCatalogSection;
  themeId: string | null;
}): Promise<void> {
  const packs: Prisma.CatalogSectionPackCreateManySectionInput[] =
    section.packs.map((pack: SeedPack, position: number) => ({
      packId: pack.id,
      position,
    }));
  await tx.catalogSection.upsert({
    where: { id: section.id },
    create: {
      id: section.id,
      name: section.name,
      position: section.position,
      themeId,
      packs: { createMany: { data: packs } },
    },
    update: {
      name: section.name,
      position: section.position,
      themeId,
      packs: { deleteMany: {}, createMany: { data: packs } },
    },
  });
}

async function seedTheme({
  tx,
  theme,
}: {
  tx: Prisma.TransactionClient;
  theme: SeedTheme;
}): Promise<{ id: string }> {
  const existingTheme: { id: string } | null = await tx.theme.findFirst({
    where: { name: { equals: theme.name, mode: 'insensitive' } },
    select: { id: true },
  });
  return (
    existingTheme ??
    tx.theme.create({
      data: { name: theme.name, icon: theme.icon },
      select: { id: true },
    })
  );
}

async function seedContent(tx: Prisma.TransactionClient): Promise<void> {
  const personalities: SeedPersonality[] = [
    ...new Set(SEED_PACKS.flatMap((pack: SeedPack) => pack.personalities)),
  ];
  const birthplaces: SeedWorldLocation[] = [
    ...new Set(
      personalities.map(({ birthplace }: SeedPersonality) => birthplace),
    ),
  ];
  await Promise.all(
    birthplaces.map((location: SeedWorldLocation) =>
      seedWorldLocation({ tx, location }),
    ),
  );
  await Promise.all(
    personalities.map((personality: SeedPersonality) =>
      seedPersonality({ tx, personality }),
    ),
  );
  await Promise.all(
    SEED_THEMES.map(async (theme: SeedTheme): Promise<void> => {
      const { id: themeId }: { id: string } = await seedTheme({ tx, theme });
      await Promise.all(
        SEED_PACKS.filter((pack: SeedPack) => pack.theme === theme).map(
          (pack: SeedPack) => seedPack({ tx, pack, themeId }),
        ),
      );
      await Promise.all(
        SEED_CATALOG_SECTIONS.filter(
          (section: SeedCatalogSection) => section.theme === theme,
        ).map((section: SeedCatalogSection) =>
          seedCatalogSection({ tx, section, themeId }),
        ),
      );
    }),
  );
  await Promise.all(
    SEED_CATALOG_SECTIONS.filter(
      (section: SeedCatalogSection) => section.theme === null,
    ).map((section: SeedCatalogSection) =>
      seedCatalogSection({ tx, section, themeId: null }),
    ),
  );
}

async function seedUsers({
  tx,
  passwordHash,
}: {
  tx: Prisma.TransactionClient;
  passwordHash: string;
}): Promise<void> {
  await Promise.all(
    SEED_USERS.map((user: SeedUser) => {
      const credentials: CreateUser = CreateUserSchema.parse({
        username: user.username,
        email: user.email,
        password: SEED_PASSWORD,
      });
      const account: Prisma.UserCreateInput = {
        username: credentials.username,
        email: credentials.email,
        type: 'email',
        role: user.role,
        password: passwordHash,
        isVerified: true,
      };
      return tx.user.upsert({
        where: { username: credentials.username },
        create: account,
        update: account,
      });
    }),
  );
}

export async function seedDatabase(prisma: PrismaClient): Promise<void> {
  const passwordHash: string = await hashPassword(SEED_PASSWORD);
  await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    await seedContent(tx);
    await seedUsers({ tx, passwordHash });
  });
}
