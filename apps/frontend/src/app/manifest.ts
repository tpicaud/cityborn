import type { MetadataRoute } from 'next';

export const dynamic: 'force-static' = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Cityborn',
    short_name: 'Cityborn',
    start_url: '/',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
