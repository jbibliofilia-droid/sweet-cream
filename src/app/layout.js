/**
 * ============================================================================
 * SOFTWARE DESARROLLADO POR: Jean Rocha — TECHNIUM
 * CLIENTE: Ariel González — Sweet Cream Concepción
 * PROYECTO: Plataforma Web E-Commerce & Gestión Administrativa
 * TODOS LOS DERECHOS RESERVADOS © 2026 TECHNIUM
 * ============================================================================
 */

import './globals.css';
import { supabaseAdmin } from '@/lib/supabase';
import SelloAutorTechnium from '@/components/decoracion/SelloAutorTechnium';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Sweet Cream Concepción | Heladería Artesanal & Postres',
  description:
    'Helados artesanales en Orompello 563, Concepción. Canastillos gigantes, conos crocantes, opciones sin azúcar y pago con tarjeta JUNAEB.',
  authors: [{ name: 'Jean Rocha', url: 'https://vercel.app' }],
  creator: 'Jean Rocha — TECHNIUM',
  publisher: 'TECHNIUM',
  other: {
    'crafted-by': 'Jean Rocha - TECHNIUM',
    'dna-signature': 'SC-2026-JR-TECHNIUM-CONCEPCION',
  },
};

const PALETAS_RAIZ = {
  frambuesa: {
    '--color-primario': '#FF4D79',
    '--color-primario-suave': 'rgba(255, 77, 121, 0.14)',
    '--color-secundario': '#FF758F',
    '--color-acento': '#2EC4B6',
    '--color-fondo': '#FFF9F2',
  },
  pistacho: {
    '--color-primario': '#1A8A7E',
    '--color-primario-suave': 'rgba(26, 138, 126, 0.14)',
    '--color-secundario': '#2EC4B6',
    '--color-acento': '#FFB800',
    '--color-fondo': '#F4FBF9',
  },
  mango: {
    '--color-primario': '#F77F00',
    '--color-primario-suave': 'rgba(247, 127, 0, 0.14)',
    '--color-secundario': '#FCBF49',
    '--color-acento': '#2EC4B6',
    '--color-fondo': '#FFFDF5',
  },
  chocolate: {
    '--color-primario': '#5C3A21',
    '--color-primario-suave': 'rgba(92, 58, 33, 0.14)',
    '--color-secundario': '#8D5B4C',
    '--color-acento': '#D49A42',
    '--color-fondo': '#FAF5F0',
  },
  arandano: {
    '--color-primario': '#5A189A',
    '--color-primario-suave': 'rgba(90, 24, 154, 0.14)',
    '--color-secundario': '#9D4EDD',
    '--color-acento': '#FF4D79',
    '--color-fondo': '#F9F5FF',
  },
  egipcio: {
    '--color-primario': '#1034A6',
    '--color-primario-suave': 'rgba(16, 52, 166, 0.14)',
    '--color-secundario': '#274C77',
    '--color-acento': '#FFB800',
    '--color-fondo': '#F4F7FC',
  },
};

export default async function RootLayout({ children }) {
  let paletaActiva = 'frambuesa';

  try {
    const { data } = await supabaseAdmin
      .from('configuracion_sitio')
      .select('valor')
      .eq('clave', 'paleta_colores')
      .single();

    if (data?.valor && PALETAS_RAIZ[data.valor]) {
      paletaActiva = data.valor;
    }
  } catch {}

  const estilosRaiz = PALETAS_RAIZ[paletaActiva];

    return (
    <html lang="es-CL" style={estilosRaiz} className="scroll-smooth">
      <body className="antialiased selection:bg-[#FFB800]/30">
        <script
          dangerouslySetInnerHTML={{
            __html: `if ('scrollRestoration' in history) { history.scrollRestoration = 'manual'; } window.scrollTo(0, 0);`,
          }}
        />
        {children}
        <SelloAutorTechnium />
      </body>
    </html>
  );
}
