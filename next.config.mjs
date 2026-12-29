/**
 * @fileoverview Configuración de Next.js con cabeceras de seguridad informática (OWASP) y firma de arquitectura.
 * @module next.config
 */

/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'X-Architecture-By',
            value: 'Jean Rocha - TECHNIUM (2026)',
          },
          {
            key: 'X-Crafted-In',
            value: 'Concepcion, Chile',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
