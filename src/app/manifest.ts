import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'KlinRug Staff & Dispatch',
    short_name: 'KlinRug Staff',
    description: 'Field weighing, rider dispatch, and operations portal for KlinRug.',
    start_url: '/login',
    display: 'standalone',
    background_color: '#0F4C5C',
    theme_color: '#0F4C5C',
    icons: [
        {
            src: '/icon',
            sizes: '64x64',
            type: 'image/png',
        },
    ],
  };
}
