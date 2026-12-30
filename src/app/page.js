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
            {/* Fila 1: Ubicación y JUNAEB con exactamente el mismo ancho */}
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

            {/* Fila 2: Horario con el mismo ancho en celular y tamaño normal en PC */}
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

          {/* Par de botones principales con exactamente el mismo ancho */}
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

              <div className="mt-20 px-2 sm:px-6 pb-6 [.menu-movil-abierto_&]:pb-48 md:[.menu-movil-abierto_&]:pb-6 w-full overflow-hidden transition-all duration-300">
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
          className="relative max-w-6xl mx-auto text-[#2D232E] pt-20 pb-14 px-4 sm:px-16 text-center rounded-t-3xl shadow-xl transition-transform duration-300 [.menu-movil-abierto_&]:translate-y-44 md:[.menu-movil-abierto_&]:translate-y-0"
        >
          {/* Borde tubular enrollado clásico del barquillo en la parte superior */}
          <div
            aria-hidden="true"
            style={{
              backgroundImage:
                'linear-gradient(180deg, #F3CA8E 0%, #D99B4E 65%, #B8792E 100%)',
            }}
            className="pointer-events-none select-none absolute top-0 left-0 right-0 h-6 sm:h-7 rounded-full border-y-2 border-[#7A4B18]/60 shadow-md z-0"
          />

          {/* Chorreo continuo desde arriba: las ondas centrales quedan detrás y dos lenguas largas caen por encima del papel sin tocar letras */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute top-0 left-0 right-0 z-20 overflow-hidden"
          >
            <svg
              viewBox="0 0 1200 320"
              preserveAspectRatio="none"
              className="w-full h-64 sm:h-72 drop-shadow-md"
            >
              <path
                d="M0,0 L1200,0 L1200,95 C1178,95 1172,265 1150,265 C1128,265 1124,78 1096,78 C1068,78 1062,195 1040,195 C1018,195 1012,56 982,56 C952,56 946,125 926,125 C906,125 898,42 860,42 C820,42 808,68 784,68 C760,68 748,34 695,34 C645,34 635,54 600,54 C565,54 555,34 505,34 C452,34 440,68 416,68 C392,68 380,42 340,42 C302,42 294,125 274,125 C254,125 248,56 218,56 C188,56 182,195 160,195 C138,195 132,78 104,78 C76,78 72,265 50,265 C28,265 22,95 0,95 Z"
                fill="var(--color-primario)"
                stroke="#5C3A21"
                strokeWidth="5"
                strokeLinejoin="round"
              />
              {/* Dos chorros largos continuos desde arriba que caen por encima de las esquinas del papel blanco sin tocar el título */}
              <path
                d="M250,0 L355,0 C342,35 332,126 312,126 C292,126 284,48 250,0 Z"
                fill="var(--color-primario)"
                stroke="#5C3A21"
                strokeWidth="4.5"
                strokeLinejoin="round"
              />
              <path
                d="M845,0 L950,0 C916,48 908,126 888,126 C868,126 858,35 845,0 Z"
                fill="var(--color-primario)"
                stroke="#5C3A21"
                strokeWidth="4.5"
                strokeLinejoin="round"
              />
              {/* Gotas cremosas sueltas cayendo por los costados lejos de las letras */}
              <ellipse
                cx="50"
                cy="292"
                rx="11"
                ry="15"
                fill="var(--color-primario)"
                stroke="#5C3A21"
                strokeWidth="4"
              />
              <ellipse
                cx="160"
                cy="222"
                rx="9"
                ry="12"
                fill="var(--color-primario)"
                stroke="#5C3A21"
                strokeWidth="4"
              />
              <ellipse
                cx="1040"
                cy="222"
                rx="9"
                ry="12"
                fill="var(--color-primario)"
                stroke="#5C3A21"
                strokeWidth="4"
              />
              <ellipse
                cx="1150"
                cy="292"
                rx="11"
                ry="15"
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
                href={
                  'https://' +
                  'https://instagram.com'
                }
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


