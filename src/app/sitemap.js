/**
 * @fileoverview Generador automático del mapa del sitio XML para indexación en Google Search Console.
 * @module app/sitemap
 */

export default function sitemap() {
  return [
    {
      url: 'https://sweetcream.cl',
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
  ];
}
