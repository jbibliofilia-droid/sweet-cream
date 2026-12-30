/**
 * @fileoverview Página principal de Sweet Cream con precarga total en servidor (SSR).
 * @module app/page
 */

import TiendaInteractiva from '@/components/catalogo/TiendaInteractiva';
import MuroResenas from '@/components/resenas/MuroResenas';
import BannerPromos from '@/components/promos/BannerPromos';
import CarruselClientes from '@/components/galeria/CarruselClientes';
import BotonArmarDesdeCero from '@/components/catalogo/BotonArmarDesdeCero';
import DecoracionLateral from '@/components/decoracion/DecoracionLateral';
import EncabezadoHelado from '@/components/decoracion/EncabezadoHelado';
import { supabaseAdmin } from '@/lib/supabase';
import AccesoSecretoAdmin from '@/components/decoracion/AccesoSecretoAdmin'; 
import BovedaCierreAdmin from '@/components/decoracion/BovedaCierreAdmin';

export const dynamic = 'force-dynamic';

const PALETAS_SERVIDOR = {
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

const PREGUNTAS_FRECUENTES = [
  {
    pregunta: '¿Dónde está ubicada la heladería Sweet Cream en Concepción?',
    respuesta:
      'Estamos ubicados en Orompello 563 (entre Barros Arana y Freire), en pleno centro de Concepción, a pasos de la Plaza de la Independencia, universidades y paraderos de locomoción.',
  },
  {
    pregunta: '¿Aceptan tarjeta JUNAEB para comprar helados?',
    respuesta:
      'Sí, aceptamos pago con tarjeta JUNAEB (Becas BAES) directamente en nuestro local para conos, canastillos y frappuccinos.',
  },
  {
    pregunta: '¿Tienen opciones de helados sin azúcar o veganos?',
    respuesta:
      'Sí, contamos con sabores elaborados 100% con fruta natural del sur, libres de azúcar añadida y aptos para todo público.',
  },
  {
    pregunta: '¿Cada cuánto tiempo cambian los sabores de helado soft?',
    respuesta:
      'Renovamos nuestra cartelera de sabores artesanales cada dos días para ofrecer siempre preparaciones frescas y novedosas.',
  },
];

export default async function HomePage() {
  let paletaActual = 'frambuesa';
  let temaInicial = 'normal';
  let saboresIniciales = [];
  let productosIniciales = [];
  let fotosIniciales = [];
  let promosIniciales = [];

  try {
    const [
      { data: configDb },
      { data: saboresDb },
      { data: prodsDb },
      { data: fotosDb },
      { data: promosDb },
    ] = await Promise.all([
      supabaseAdmin.from('configuracion_sitio').select('clave, valor'),
      supabaseAdmin
        .from('sabores_rotativos')
        .select('id, nombre, tipo, sin_azucar, color_badge')
        .eq('activo', true)
        .order('actualizado_en', { ascending: false }),
      supabaseAdmin
        .from('productos_carta')
        .select('id, nombre, descripcion, precio, acepta_junaeb, en_promocion, imagen_url')
        .order('creado_en', { ascending: true }),
      supabaseAdmin
        .from('galeria_clientes')
        .select('id, titulo, descripcion, imagen_url')
        .order('creado_en', { ascending: false }),
      supabaseAdmin
        .from('promociones')
        .select('id, etiqueta, titulo, detalle, color_fondo, producto_id')
        .eq('activa', true)
        .order('creado_en', { ascending: false }),
    ]);

    (configDb || []).forEach((row) => {
      if (row.clave === 'paleta_colores') paletaActual = row.valor;
      if (row.clave === 'decoracion_lateral') temaInicial = row.valor;
    });

    saboresIniciales = (saboresDb || []).map((s) => ({
      id: s.id,
      nombre: s.nombre,
      tipo: s.tipo,
      sinAzucar: s.sin_azucar,
      colorBadge: s.color_badge,
    }));

    productosIniciales = (prodsDb || []).map((p) => ({
      id: p.id,
      nombre: p.nombre,
      descripcion: p.descripcion,
      precio: p.precio,
      aceptaJunaeb: p.acepta_junaeb,
      enPromocion: Boolean(p.en_promocion),
      imagen: p.imagen_url,
      alt: `${p.nombre} en Sweet Cream Concepción`,
    }));

    fotosIniciales = (fotosDb || []).map((f) => ({
      id: f.id,
      url: f.imagen_url,
      alt: `${f.titulo} - Sweet Cream Concepción`,
      titulo: f.titulo,
      descripcion: f.descripcion,
    }));

    promosIniciales = (promosDb || []).map((p) => ({
      id: p.id,
      etiqueta: p.etiqueta,
      titulo: p.titulo,
      detalle: p.detalle,
      colorFondo: p.color_fondo,
      productoId: p.producto_id || '',
    }));
  } catch {}

    const estilosIniciales = PALETAS_SERVIDOR[paletaActual] || PALETAS_SERVIDOR.frambuesa;

  return (
    <div
      id="contenedor-raiz"
      style={{ ...estilosIniciales, backgroundColor: 'var(--color-fondo)' }}
      className="min-h-screen flex flex-col transition-colors duration-300"
    >
      <EncabezadoHelado />

      <main className="flex-1 w-full">
        <BannerPromos promosIniciales={promosIniciales} />

        <section className="pt-4 pb-12 md:py-14 px-4 text-center max-w-4xl mx-auto">
          <div className="flex flex-col items-center gap-2 mb-4 md:mb-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-xl">
              <span
                data-clave-admin="3"
                style={{
                  backgroundColor: 'var(--color-primario-suave)',
                  color: 'var(--color-primario)',
                }}
                className="w-full py-1.5 px-4 flex items-center justify-center rounded-full font-bold text-xs md:text-sm select-none border border-transparent"
              >
                📍 Orompello 563, Concepción
              </span>
              <span className="w-full py-1.5 px-4 flex items-center justify-center rounded-full bg-[#00509D]/12 text-[#00509D] border border-[#00509D]/25 font-extrabold text-xs md:text-sm">
                💳 Aceptamos Tarjeta JUNAEB
              </span>
            </div>

            <span className="w-full sm:w-auto max-w-xl bg-[#FFB800]/20 text-[#9A6B00] font-bold px-4 py-1.5 rounded-full text-xs md:text-sm">
              🕒 Lun a Sáb 12:00 – 20:30 hrs • Dom 13:00 – 20:00 hrs
            </span>
          </div>

          <h1 className="text-[2.15rem] sm:text-5xl md:text-6xl font-extrabold text-[#2D232E] leading-[1.12]">
            Helados artesanales hechos con cariño en{' '}
            <span style={{ color: 'var(--color-primario)' }}>Concepción</span>
          </h1>

          <p className="mt-3.5 md:mt-4 text-base md:text-lg text-gray-700 max-w-2xl mx-auto leading-relaxed">
            Disfruta a tu manera de nuestros canastillos gigantes, conos crocantes, frappuccinos y
            opciones 100% fruta sin azúcar en el corazón de la ciudad.
          </p>

          <div className="mt-14 md:mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
            <a
              href="#carta"
              style={{ backgroundColor: 'var(--color-primario)' }}
              className="w-full py-3.5 px-7 flex items-center justify-center border-2 border-transparent hover:opacity-90 text-white font-bold rounded-2xl shadow-md transition"
            >
              Armar mi Helado Online
            </a>
            <BotonArmarDesdeCero />
          </div>
        </section>

        <TiendaInteractiva
          saboresIniciales={saboresIniciales}
          productosIniciales={productosIniciales}
        />
        <CarruselClientes fotosIniciales={fotosIniciales} />
        <MuroResenas />

        <section id="faq" className="py-12 px-4 max-w-4xl mx-auto scroll-mt-36">
          <h2 className="text-2xl md:text-3xl font-bold text-center text-[#2D232E] mb-8">
            Preguntas Frecuentes sobre Sweet Cream
          </h2>
          <div className="space-y-4">
            {PREGUNTAS_FRECUENTES.map((faq, index) => (
              <details
                key={index}
                style={{ borderColor: 'var(--color-primario-suave)' }}
                className="bg-white p-5 rounded-2xl shadow-sm border-2 group"
              >
                <summary className="font-bold text-[#2D232E] cursor-pointer list-none flex justify-between items-center">
                  <span>{faq.pregunta}</span>
                  <span style={{ color: 'var(--color-primario)' }} className="font-extrabold">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-sm text-gray-600 leading-relaxed">{faq.respuesta}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <div className="mt-28 md:mt-36 px-2 sm:px-6 pb-6 w-full overflow-hidden">
        <footer
          style={{
            backgroundColor: '#E8B878',
            backgroundImage: `
              linear-gradient(45deg, rgba(193, 134, 60, 0.28) 25%, transparent 25%),
              linear-gradient(-45deg, rgba(193, 134, 60, 0.28) 25%, transparent 25%),
              linear-gradient(45deg, transparent 75%, rgba(193, 134, 60, 0.28) 75%),
              linear-gradient(-45deg, transparent 75%, rgba(193, 134, 60, 0.28) 75%)
            `,
            backgroundSize: '28px 28px',
            clipPath: 'polygon(0% 0%, 100% 0%, 92% 100%, 8% 100%)',
          }}
          className="relative max-w-6xl mx-auto text-[#2D232E] pt-18 pb-10 px-4 sm:px-16 text-center rounded-t-3xl shadow-xl"
        >
          {/* Cuello liso con doble borde tubular del barquillo (ahora bien visible en gran parte del borde) */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute top-0 left-0 right-0 z-10 flex flex-col"
          >
            {/* Aro tubular superior */}
            <div
              style={{
                backgroundImage:
                  'linear-gradient(180deg, #F6D39B 0%, #DF9F50 65%, #BA782B 100%)',
              }}
              className="w-full h-3.5 sm:h-4 rounded-full border-2 border-[#5C3A21] shadow-xs"
            />
            {/* Banda lisa intermedia del cuello del cono */}
            <div
              style={{
                backgroundImage:
                  'linear-gradient(180deg, #EAB977 0%, #D99B4E 100%)',
              }}
              className="w-full h-4 sm:h-5 border-x-2 border-[#5C3A21]"
            />
            {/* Segundo aro tubular inferior */}
            <div
              style={{
                backgroundImage:
                  'linear-gradient(180deg, #F3CA8E 0%, #D69546 65%, #B06F24 100%)',
              }}
              className="w-full h-3 sm:h-3.5 rounded-full border-2 border-[#5C3A21] shadow-md"
            />
          </div>

          {/* Solo algunos chorreos sueltos cayendo desde arriba, dejando el borde tubular visible entre medio */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute top-0 left-0 right-0 z-20 overflow-hidden"
          >
            <svg
              viewBox="0 0 1200 130"
              preserveAspectRatio="none"
              className="w-full h-20 sm:h-24 drop-shadow-sm"
            >
              {/* Chorreo 1 (izquierda) */}
              <path
                d="M70,0 L165,0 C150,24 146,82 124,82 C102,82 96,26 70,0 Z"
                fill="var(--color-primario)"
                stroke="#5C3A21"
                strokeWidth="4.5"
                strokeLinejoin="round"
              />
              {/* Gotita suelta bajo chorreo 1 */}
              <ellipse
                cx="124"
                cy="106"
                rx="7"
                ry="10"
                fill="var(--color-primario)"
                stroke="#5C3A21"
                strokeWidth="4"
              />

              {/* Chorreo 2 (centro-izquierda, más corto) */}
              <path
                d="M340,0 L420,0 C406,18 402,56 384,56 C366,56 360,20 340,0 Z"
                fill="var(--color-primario)"
                stroke="#5C3A21"
                strokeWidth="4.5"
                strokeLinejoin="round"
              />

              {/* Chorreo 3 (centro-derecha, más corto) */}
              <path
                d="M780,0 L860,0 C840,20 834,56 816,56 C798,56 794,18 780,0 Z"
                fill="var(--color-primario)"
                stroke="#5C3A21"
                strokeWidth="4.5"
                strokeLinejoin="round"
              />

              {/* Chorreo 4 (derecha) */}
              <path
                d="M1035,0 L1130,0 C1104,26 1098,82 1076,82 C1054,82 1050,24 1035,0 Z"
                fill="var(--color-primario)"
                stroke="#5C3A21"
                strokeWidth="4.5"
                strokeLinejoin="round"
              />
              {/* Gotita suelta bajo chorreo 4 */}
              <ellipse
                cx="1076"
                cy="106"
                rx="7"
                ry="10"
                fill="var(--color-primario)"
                stroke="#5C3A21"
                strokeWidth="4"
              />
            </svg>
          </div>

          <div className="relative z-10 max-w-2xl mx-auto bg-white/95 backdrop-blur-xs rounded-3xl p-6 md:p-8 shadow-md border border-[#C88A3B]/40 space-y-4">
            <div>
              <p
                style={{ color: 'var(--color-primario)' }}
                className="font-extrabold text-xl md:text-2xl"
              >
                Sweet Cream Concepción
              </p>
              <p className="font-bold text-sm text-[#2D232E] mt-1">
                Orompello 563, Concepción • Región del Biobío
              </p>
              <p className="text-gray-700 text-xs font-bold mt-1">
                Horario: Lun a Sáb 12:00 – 20:30 hrs • Dom 13:00 – 20:00 hrs
              </p>
              <p className="text-gray-600 text-xs mt-1">
                Heladería artesanal familiar • Pagos con Débito, Crédito, Efectivo y JUNAEB
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 max-w-lg mx-auto">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  backgroundImage:
                    'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
                }}
                className="w-full inline-flex items-center justify-center gap-2 text-white font-bold text-xs md:text-sm px-5 py-3 rounded-2xl shadow-md hover:opacity-90 transition"
              >
                📸 Instagram (@sweetcreamcl)
              </a>

              <a
                href={
                  'https://' +
                  'wa.me/' +
                  '56941338408' +
                  '?text=' +
                  encodeURIComponent('Hola Sweet Cream! Quisiera hacer una consulta.')
                }
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-xs md:text-sm px-5 py-3 rounded-2xl shadow-md transition"
              >
                💬 WhatsApp Directo
              </a>
            </div>

            <div className="pt-4 border-t border-gray-200 flex flex-col items-center gap-2">
              <p className="text-[11px] text-gray-500">
                © {new Date().getFullYear()} Sweet Cream . Hecho con cariño en Concepción.
              </p>
              <span className="inline-flex items-center gap-1.5 bg-[#EBF0FA] border border-[#1034A6]/25 px-4 py-1.5 rounded-full text-xs font-extrabold tracking-widest uppercase text-[#1B263B] shadow-2xs">
                Desarrollado por <strong className="text-[#1034A6]">TECHNIUM</strong>
              </span>
            </div>
          </div>
        </footer>
      </div>
      <DecoracionLateral temaInicial={temaInicial} />
      <AccesoSecretoAdmin />
    </div>
  );
}


