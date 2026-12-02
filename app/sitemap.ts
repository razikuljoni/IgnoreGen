import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://ignoregen.vercel.app';
  return [
    {
      url: baseUrl,
      lastModified: '2026-03-01',
      changeFrequency: 'weekly',
      priority: 1.0,
    },
  ];
}
