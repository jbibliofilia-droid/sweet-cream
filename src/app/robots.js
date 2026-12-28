/**
 * @fileoverview Configuración de reglas de rastreo para motores de búsqueda (SEO Técnico).
 * @module app/robots
 */

export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: '/api/',
    },
    sitemap: 'https://sweetcream.cl',
  };
}
