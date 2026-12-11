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

const MISCELLANEOUS: SeedTheme = {
  name: 'Divers',
  icon: ThemeIconSchema.parse({
    name: 'ic:baseline-category',
    svg: '<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24"><path fill="currentColor" d="m12 2l-5.5 9h11z"/><circle cx="17.5" cy="17.5" r="4.5" fill="currentColor"/><path fill="currentColor" d="M3 13.5h8v8H3z"/></svg>',
  }),
};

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

const SEED_THEMES: SeedTheme[] = [
  MISCELLANEOUS,
  SPORT,
  ENTERTAINMENT,
  EDUCATION,
  MUSIC,
];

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

const VITRY_SUR_SEINE: SeedWorldLocation = {
  osmRelationId: '104768',
  name: 'Vitry-sur-Seine',
  displayName: 'Vitry-sur-Seine, Val-de-Marne, France',
  centroid: [48.7876, 2.3916],
  boundingBox: { west: 2.367, south: 48.77, east: 2.423, north: 48.809 },
};

const LONDON: SeedWorldLocation = {
  osmRelationId: '175342',
  name: 'Londres',
  displayName: 'Londres, Angleterre, Royaume-Uni',
  centroid: [51.5074, -0.1278],
  boundingBox: { west: -0.51, south: 51.286, east: 0.334, north: 51.692 },
};

const STEVENAGE: SeedWorldLocation = {
  osmRelationId: '2684172',
  name: 'Stevenage',
  displayName: 'Stevenage, Angleterre, Royaume-Uni',
  centroid: [51.9017, -0.2027],
  boundingBox: { west: -0.234, south: 51.869, east: -0.147, north: 51.932 },
};

const SALZBURG: SeedWorldLocation = {
  osmRelationId: '86538',
  name: 'Salzbourg',
  displayName: 'Salzbourg, Autriche',
  centroid: [47.7981, 13.0465],
  boundingBox: { west: 12.986, south: 47.751, east: 13.128, north: 47.854 },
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

const ULM: SeedWorldLocation = {
  osmRelationId: '62495',
  name: 'Ulm',
  displayName: 'Ulm, Bade-Wurtemberg, Allemagne',
  centroid: [48.3985, 9.9912],
  boundingBox: { west: 9.842, south: 48.307, east: 10.043, north: 48.469 },
};

const LOS_ANGELES: SeedWorldLocation = {
  osmRelationId: '207359',
  name: 'Los Angeles',
  displayName: 'Los Angeles, Californie, États-Unis',
  centroid: [34.0537, -118.2428],
  boundingBox: { west: -118.668, south: 33.704, east: -118.155, north: 34.337 },
};

const OAKLAND: SeedWorldLocation = {
  osmRelationId: '2833530',
  name: 'Oakland',
  displayName: 'Oakland, Californie, États-Unis',
  centroid: [37.8045, -122.2714],
  boundingBox: { west: -122.356, south: 37.63, east: -122.114, north: 37.885 },
};

const NEW_YORK: SeedWorldLocation = {
  osmRelationId: '175905',
  name: 'New York',
  displayName: 'New York, État de New York, États-Unis',
  centroid: [40.7127, -74.006],
  boundingBox: { west: -74.259, south: 40.477, east: -73.7, north: 40.917 },
};

const ABERDEEN: SeedWorldLocation = {
  osmRelationId: '238017',
  name: 'Aberdeen',
  displayName: 'Aberdeen, Washington, États-Unis',
  centroid: [46.9754, -123.8157],
  boundingBox: {
    west: -123.861,
    south: 46.944,
    east: -123.681,
    north: 47.021,
  },
};

const SAGINAW: SeedWorldLocation = {
  osmRelationId: '134509',
  name: 'Saginaw',
  displayName: 'Saginaw, Michigan, États-Unis',
  centroid: [43.42, -83.949],
  boundingBox: { west: -83.996, south: 43.38, east: -83.902, north: 43.47 },
};

const SANTIAGO: SeedWorldLocation = {
  osmRelationId: '164609',
  name: 'Santiago',
  displayName: 'Santiago, Région métropolitaine de Santiago, Chili',
  centroid: [-33.4378, -70.6506],
  boundingBox: { west: -70.692, south: -33.479, east: -70.625, north: -33.426 },
};

const ROSARIO: SeedWorldLocation = {
  osmRelationId: '3594027',
  name: 'Rosario',
  displayName: 'Rosario, Santa Fe, Argentine',
  centroid: [-32.9594, -60.6617],
  boundingBox: { west: -60.783, south: -33.035, east: -60.612, north: -32.87 },
};

const BAMAKO: SeedWorldLocation = {
  osmRelationId: '2105525',
  name: 'Bamako',
  displayName: 'Bamako, Mali',
  centroid: [12.6493, -8.0003],
  boundingBox: { west: -8.074, south: 12.511, east: -7.901, north: 12.714 },
};

const ENUGU: SeedWorldLocation = {
  osmRelationId: '14306407',
  name: 'Enugu',
  displayName: "Enugu North, État d'Enugu, Nigeria",
  centroid: [6.4497, 7.5137],
  boundingBox: { west: 7.447, south: 6.397, east: 7.631, north: 6.485 },
};

const ALEXANDRIA: SeedWorldLocation = {
  osmRelationId: '3061846',
  name: 'Alexandrie',
  displayName: 'Alexandrie, Égypte',
  centroid: [31.1992, 29.8952],
  boundingBox: { west: 29.472, south: 30.36, east: 30.093, north: 31.59 },
};

const ZANZIBAR: SeedWorldLocation = {
  osmRelationId: '12990995',
  name: 'Zanzibar',
  displayName: 'Mjini, Zanzibar, Tanzanie',
  centroid: [-6.1665, 39.2074],
  boundingBox: { west: 39.185, south: -6.195, east: 39.227, north: -6.137 },
};

const BUNKYO: SeedWorldLocation = {
  osmRelationId: '1758878',
  name: 'Bunkyō',
  displayName: 'Bunkyō, Tokyo, Japon',
  centroid: [35.708, 139.7523],
  boundingBox: { west: 139.717, south: 35.699, east: 139.772, north: 35.736 },
};

const PORBANDAR: SeedWorldLocation = {
  osmRelationId: '8259846',
  name: 'Porbandar',
  displayName: 'Porbandar, Gujarat, Inde',
  centroid: [21.6409, 69.611],
  boundingBox: { west: 69.371, south: 21.227, east: 70.148, north: 21.979 },
};

const MARION_COTILLARD: SeedPersonality = {
  name: 'Marion Cotillard',
  shortDescription: 'Actrice française',
  description: 'Actrice française, Oscar de la meilleure actrice.',
  wikidataId: 'Q8927',
  image:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Marion_Cotillard-1061_%28cropped%29.jpg/500px-Marion_Cotillard-1061_%28cropped%29.jpg',
  birthplace: PARIS,
};

const OMAR_SY: SeedPersonality = {
  name: 'Omar Sy',
  shortDescription: 'Acteur français',
  description: 'Acteur et humoriste français, César du meilleur acteur.',
  wikidataId: 'Q357387',
  image:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Omar_Sy_avp_Samba_2014.jpg/500px-Omar_Sy_avp_Samba_2014.jpg',
  birthplace: TRAPPES,
};

const CINEMA: SeedPack = {
  id: '5eed0000-0000-4000-8000-000000000001',
  name: 'Cinéma',
  description: 'Des stars du grand écran.',
  image:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Bowl_of_Popcorn_%28Unsplash%29.jpg/960px-Bowl_of_Popcorn_%28Unsplash%29.jpg',
  isPublished: true,
  theme: ENTERTAINMENT,
  personalities: [
    MARION_COTILLARD,
    {
      name: 'Leonardo DiCaprio',
      shortDescription: 'Acteur américain',
      description: 'Acteur et producteur américain.',
      wikidataId: 'Q38111',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Leonardo_DiCaprio_-_BFI_Southbank_3_%28crop%29.jpg/500px-Leonardo_DiCaprio_-_BFI_Southbank_3_%28crop%29.jpg',
      birthplace: LOS_ANGELES,
    },
    OMAR_SY,
  ],
};

const POP: SeedPack = {
  id: '5eed0000-0000-4000-8000-000000000002',
  name: 'Pop',
  description: 'Des icônes de la musique pop.',
  image:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Smoke_and_light_beams_%28Unsplash%29.jpg/960px-Smoke_and_light_beams_%28Unsplash%29.jpg',
  isPublished: true,
  theme: MUSIC,
  personalities: [
    {
      name: 'Lady Gaga',
      shortDescription: 'Chanteuse américaine',
      description: 'Chanteuse, autrice-compositrice et actrice américaine.',
      wikidataId: 'Q19848',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Lady_Gaga_at_Oscars_2016.jpg/500px-Lady_Gaga_at_Oscars_2016.jpg',
      birthplace: NEW_YORK,
    },
    {
      name: 'Adele',
      shortDescription: 'Chanteuse britannique',
      description: 'Chanteuse et autrice-compositrice britannique.',
      wikidataId: 'Q23215',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Adele_2016.jpg/500px-Adele_2016.jpg',
      birthplace: LONDON,
    },
  ],
};

const TV_SERIES: SeedPack = {
  id: '5eed0000-0000-4000-8000-000000000003',
  name: 'Séries',
  description: 'Les visages des séries à succès.',
  image:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/Vintage_television_%28Unsplash%29.jpg/960px-Vintage_television_%28Unsplash%29.jpg',
  isPublished: true,
  theme: ENTERTAINMENT,
  personalities: [
    {
      name: 'Pedro Pascal',
      shortDescription: 'Acteur chilo-américain',
      description: 'Acteur chilo-américain, révélé par les séries.',
      wikidataId: 'Q14752155',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Pedro_Pascal_by_Gage_Skidmore.jpg/500px-Pedro_Pascal_by_Gage_Skidmore.jpg',
      birthplace: SANTIAGO,
    },
    {
      name: 'Zendaya',
      shortDescription: 'Actrice américaine',
      description: 'Actrice et chanteuse américaine.',
      wikidataId: 'Q189489',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Zendaya-byPhilipRomano.jpg/500px-Zendaya-byPhilipRomano.jpg',
      birthplace: OAKLAND,
    },
  ],
};

const JAPANESE_ANIMATION: SeedPack = {
  id: '5eed0000-0000-4000-8000-000000000004',
  name: 'Animation japonaise',
  description: "Les maîtres de l'animation japonaise.",
  image:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Two_Japanese_lanterns_%28Unsplash%29.jpg/960px-Two_Japanese_lanterns_%28Unsplash%29.jpg',
  isPublished: true,
  theme: ENTERTAINMENT,
  personalities: [
    {
      name: 'Hayao Miyazaki',
      shortDescription: "Réalisateur japonais d'animation",
      description: 'Réalisateur japonais, cofondateur du studio Ghibli.',
      wikidataId: 'Q55400',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/f/ff/HayaoMiyazakiCCJuly09.jpg/500px-HayaoMiyazakiCCJuly09.jpg',
      birthplace: BUNKYO,
    },
  ],
};

const FRENCH_RAP: SeedPack = {
  id: '5eed0000-0000-4000-8000-000000000005',
  name: 'Rap français',
  description: 'Les voix du rap francophone.',
  image:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/2/26/Microphone_%28Unsplash%29.jpg/960px-Microphone_%28Unsplash%29.jpg',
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
    {
      name: 'Aya Nakamura',
      shortDescription: 'Chanteuse franco-malienne',
      description: 'Chanteuse franco-malienne de pop urbaine.',
      wikidataId: 'Q37793136',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/Aya_Nakamura_IMG_4756_%28cropped%29.jpg/500px-Aya_Nakamura_IMG_4756_%28cropped%29.jpg',
      birthplace: BAMAKO,
    },
    {
      name: 'Orelsan',
      shortDescription: 'Rappeur français',
      description: 'Rappeur, acteur et réalisateur français.',
      wikidataId: 'Q2813374',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/4/43/Orelsan_Deauville_2019.jpg/500px-Orelsan_Deauville_2019.jpg',
      birthplace: ALENCON,
    },
  ],
};

const ROCK: SeedPack = {
  id: '5eed0000-0000-4000-8000-000000000006',
  name: 'Rock',
  description: 'Les légendes du rock.',
  image:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/Guitar_performance_near_the_amplifier_%28Unsplash%29.jpg/960px-Guitar_performance_near_the_amplifier_%28Unsplash%29.jpg',
  isPublished: true,
  theme: MUSIC,
  personalities: [
    {
      name: 'Freddie Mercury',
      shortDescription: 'Chanteur britannique',
      description: 'Chanteur britannique, leader du groupe Queen.',
      wikidataId: 'Q15869',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ef/Freddie_Mercury_performing_in_New_Haven%2C_CT%2C_November_1977.jpg/500px-Freddie_Mercury_performing_in_New_Haven%2C_CT%2C_November_1977.jpg',
      birthplace: ZANZIBAR,
    },
    {
      name: 'Kurt Cobain',
      shortDescription: 'Chanteur américain',
      description: 'Chanteur et guitariste américain, leader de Nirvana.',
      wikidataId: 'Q8446',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/3/37/Nirvana_around_1992_%28cropped%29.jpg/500px-Nirvana_around_1992_%28cropped%29.jpg',
      birthplace: ABERDEEN,
    },
  ],
};

const CLASSICAL_MUSIC: SeedPack = {
  id: '5eed0000-0000-4000-8000-000000000007',
  name: 'Classique',
  description: 'Les grands compositeurs.',
  image:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Dusty_violin_%28Unsplash%29.jpg/960px-Dusty_violin_%28Unsplash%29.jpg',
  isPublished: true,
  theme: MUSIC,
  personalities: [
    {
      name: 'Wolfgang Amadeus Mozart',
      shortDescription: 'Compositeur autrichien',
      description: 'Compositeur autrichien de la période classique.',
      wikidataId: 'Q254',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Wolfgang-amadeus-mozart_1.jpg/500px-Wolfgang-amadeus-mozart_1.jpg',
      birthplace: SALZBURG,
    },
  ],
};

const FOOTBALL: SeedPack = {
  id: '5eed0000-0000-4000-8000-000000000008',
  name: 'Football',
  description: 'Les stars du ballon rond.',
  image:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/Adidas_soccer_ball_on_a_grass_pitch_%28Unsplash%29.jpg/960px-Adidas_soccer_ball_on_a_grass_pitch_%28Unsplash%29.jpg',
  isPublished: true,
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
      name: 'Lionel Messi',
      shortDescription: 'Footballeur argentin',
      description: 'Footballeur argentin, champion du monde.',
      wikidataId: 'Q615',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Leo_Messi_Argentina_v_Egypt_7_July_2026-1.jpg/500px-Leo_Messi_Argentina_v_Egypt_7_July_2026-1.jpg',
      birthplace: ROSARIO,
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

const TENNIS: SeedPack = {
  id: '5eed0000-0000-4000-8000-000000000009',
  name: 'Tennis',
  description: 'Les champions de la petite balle jaune.',
  image:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/7/72/Tennis_line_markings_%28Unsplash%29.jpg/960px-Tennis_line_markings_%28Unsplash%29.jpg',
  isPublished: true,
  theme: SPORT,
  personalities: [
    {
      name: 'Rafael Nadal',
      shortDescription: 'Joueur de tennis espagnol',
      description:
        'Joueur de tennis espagnol, quatorze fois vainqueur à Roland-Garros.',
      wikidataId: 'Q10132',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/7/71/Rafael_Nadal_en_2024_%28cropped%29.jpg/500px-Rafael_Nadal_en_2024_%28cropped%29.jpg',
      birthplace: MANACOR,
    },
    {
      name: 'Serena Williams',
      shortDescription: 'Joueuse de tennis américaine',
      description:
        'Joueuse de tennis américaine, vingt-trois titres du Grand Chelem.',
      wikidataId: 'Q11459',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Serena_Williams_at_2013_US_Open.jpg/500px-Serena_Williams_at_2013_US_Open.jpg',
      birthplace: SAGINAW,
    },
  ],
};

const FORMULA_ONE: SeedPack = {
  id: '5eed0000-0000-4000-8000-000000000010',
  name: 'Formule 1',
  description: 'Les pilotes les plus titrés.',
  image:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/6/65/Racing_Around_The_Curve_%28Unsplash%29.jpg/960px-Racing_Around_The_Curve_%28Unsplash%29.jpg',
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
  ],
};

const SCIENCES: SeedPack = {
  id: '5eed0000-0000-4000-8000-000000000011',
  name: 'Sciences',
  description: 'Les esprits qui ont changé la science.',
  image:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Plants_in_beakers_%28Unsplash%29.jpg/960px-Plants_in_beakers_%28Unsplash%29.jpg',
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
      name: 'Albert Einstein',
      shortDescription: 'Physicien',
      description: 'Physicien théoricien, auteur de la relativité.',
      wikidataId: 'Q937',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Einstein_1921_by_F_Schmutzer_-_restoration.jpg/500px-Einstein_1921_by_F_Schmutzer_-_restoration.jpg',
      birthplace: ULM,
    },
  ],
};

const HISTORY: SeedPack = {
  id: '5eed0000-0000-4000-8000-000000000012',
  name: 'Histoire',
  description: "Les figures qui ont marqué l'histoire.",
  image:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/Castle_ruins_in_winter_%28Unsplash%29.jpg/960px-Castle_ruins_in_winter_%28Unsplash%29.jpg',
  isPublished: true,
  theme: EDUCATION,
  personalities: [
    {
      name: 'Napoléon Bonaparte',
      shortDescription: 'Empereur des Français',
      description: 'Général puis empereur des Français.',
      wikidataId: 'Q517',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/5/50/Jacques-Louis_David_-_The_Emperor_Napoleon_in_His_Study_at_the_Tuileries_-_Google_Art_Project.jpg/500px-Jacques-Louis_David_-_The_Emperor_Napoleon_in_His_Study_at_the_Tuileries_-_Google_Art_Project.jpg',
      birthplace: AJACCIO,
    },
    {
      name: 'Cléopâtre',
      shortDescription: "Reine d'Égypte",
      description: "Dernière reine de l'Égypte ptolémaïque.",
      wikidataId: 'Q635',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Kleopatra-VII.-Altes-Museum-Berlin1.jpg/500px-Kleopatra-VII.-Altes-Museum-Berlin1.jpg',
      birthplace: ALEXANDRIA,
    },
    {
      name: 'Mahatma Gandhi',
      shortDescription: "Figure de l'indépendance indienne",
      description: "Dirigeant du mouvement pour l'indépendance de l'Inde.",
      wikidataId: 'Q1001',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7a/Mahatma-Gandhi%2C_studio%2C_1931.jpg/500px-Mahatma-Gandhi%2C_studio%2C_1931.jpg',
      birthplace: PORBANDAR,
    },
  ],
};

const LITERATURE: SeedPack = {
  id: '5eed0000-0000-4000-8000-000000000013',
  name: 'Littérature',
  description: 'Les grandes plumes.',
  image:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1c/Old_books_%28Unsplash%29.jpg/960px-Old_books_%28Unsplash%29.jpg',
  isPublished: true,
  theme: EDUCATION,
  personalities: [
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
      name: 'Chimamanda Ngozi Adichie',
      shortDescription: 'Écrivaine nigériane',
      description: 'Romancière et essayiste nigériane.',
      wikidataId: 'Q230141',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/4/48/2025-06-16_Chimamanda_Ngozi_Adichie_no_Fronteiras_do_Pensamento_2025_em_S%C3%A3o_Paulo%2C_013_%28cropped%29.jpg/500px-2025-06-16_Chimamanda_Ngozi_Adichie_no_Fronteiras_do_Pensamento_2025_em_S%C3%A3o_Paulo%2C_013_%28cropped%29.jpg',
      birthplace: ENUGU,
    },
  ],
};

const INTERNET: SeedPack = {
  id: '5eed0000-0000-4000-8000-000000000014',
  name: 'Internet',
  description: 'Les stars du web.',
  image: null,
  isPublished: true,
  theme: MISCELLANEOUS,
  personalities: [
    {
      name: 'Squeezie',
      shortDescription: 'Vidéaste français',
      description: 'Vidéaste et streamer français.',
      wikidataId: 'Q20971386',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/6/61/Squeezie_Zack_en_Roue_Libre_2025_%28cropped%29.png/500px-Squeezie_Zack_en_Roue_Libre_2025_%28cropped%29.png',
      birthplace: VITRY_SUR_SEINE,
    },
  ],
};

const FRENCH_CINEMA: SeedPack = {
  id: '5eed0000-0000-4000-8000-000000000015',
  name: 'Cinéma français',
  description: 'Les talents du cinéma français.',
  image: null,
  isPublished: false,
  theme: ENTERTAINMENT,
  personalities: [MARION_COTILLARD, OMAR_SY],
};

const SEED_PACKS: SeedPack[] = [
  CINEMA,
  POP,
  TV_SERIES,
  JAPANESE_ANIMATION,
  FRENCH_RAP,
  ROCK,
  CLASSICAL_MUSIC,
  FOOTBALL,
  TENNIS,
  FORMULA_ONE,
  SCIENCES,
  HISTORY,
  LITERATURE,
  INTERNET,
  FRENCH_CINEMA,
];

const SEED_CATALOG_SECTIONS: SeedCatalogSection[] = [
  {
    id: '5eed0000-0000-4000-8000-000000000101',
    name: 'À la une',
    position: 1,
    theme: null,
    packs: [CINEMA, FOOTBALL, FRENCH_RAP, HISTORY],
  },
  {
    id: '5eed0000-0000-4000-8000-000000000102',
    name: 'Parties rapides',
    position: 2,
    theme: null,
    packs: [
      JAPANESE_ANIMATION,
      FORMULA_ONE,
      CLASSICAL_MUSIC,
      INTERNET,
      TV_SERIES,
      TENNIS,
    ],
  },
  {
    id: '5eed0000-0000-4000-8000-000000000103',
    name: 'Bientôt disponible',
    position: 3,
    theme: null,
    packs: [FRENCH_CINEMA],
  },
  {
    id: '5eed0000-0000-4000-8000-000000000104',
    name: 'Sports collectifs',
    position: 0,
    theme: SPORT,
    packs: [FOOTBALL],
  },
  {
    id: '5eed0000-0000-4000-8000-000000000105',
    name: 'Sports individuels',
    position: 1,
    theme: SPORT,
    packs: [TENNIS, FORMULA_ONE],
  },
  {
    id: '5eed0000-0000-4000-8000-000000000106',
    name: 'Les incontournables',
    position: 0,
    theme: MUSIC,
    packs: [POP, ROCK, CLASSICAL_MUSIC],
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
