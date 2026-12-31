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
    '--filtro-tienda': 'none',
    '--filtro-dulce': 'none',
    '--velo-tienda': 'transparent',
    '--sombra-tienda': 'none',
  },
  pistacho: {
    '--color-primario': '#1A8A7E',
    '--color-primario-suave': 'rgba(26, 138, 126, 0.14)',
    '--color-secundario': '#2EC4B6',
    '--color-acento': '#FFB800',
    '--color-fondo': '#F4FBF9',
    '--filtro-tienda': 'hue-rotate(-15deg) saturate(1.05)',
    '--filtro-dulce': 'hue-rotate(-15deg)',
    '--velo-tienda': 'rgba(46, 196, 182, 0.08)',
    '--sombra-tienda': 'none',
  },
  mango: {
    '--color-primario': '#F77F00',
    '--color-primario-suave': 'rgba(247, 127, 0, 0.14)',
    '--color-secundario': '#FCBF49',
    '--color-acento': '#2EC4B6',
    '--color-fondo': '#FFFDF5',
    '--filtro-tienda': 'sepia(0.18) saturate(1.2) hue-rotate(-12deg)',
    '--filtro-dulce': 'sepia(0.15) saturate(1.15)',
    '--velo-tienda': 'rgba(252, 191, 73, 0.1)',
    '--sombra-tienda': 'none',
  },
  chocolate: {
    '--color-primario': '#5C3A21',
    '--color-primario-suave': 'rgba(92, 58, 33, 0.14)',
    '--color-secundario': '#8D5B4C',
    '--color-acento': '#D49A42',
    '--color-fondo': '#FAF5F0',
    '--filtro-tienda': 'sepia(0.28) contrast(1.04) brightness(0.96)',
    '--filtro-dulce': 'sepia(0.22) brightness(0.98)',
    '--velo-tienda': 'rgba(92, 58, 33, 0.1)',
    '--sombra-tienda': 'none',
  },
  arandano: {
    '--color-primario': '#5A189A',
    '--color-primario-suave': 'rgba(90, 24, 154, 0.14)',
    '--color-secundario': '#9D4EDD',
    '--color-acento': '#FF4D79',
    '--color-fondo': '#F9F5FF',
    '--filtro-tienda': 'hue-rotate(38deg) saturate(1.12)',
    '--filtro-dulce': 'hue-rotate(32deg) saturate(1.06)',
    '--velo-tienda': 'rgba(157, 78, 221, 0.1)',
    '--sombra-tienda': 'none',
  },
  egipcio: {
    '--color-primario': '#1034A6',
    '--color-primario-suave': 'rgba(16, 52, 166, 0.14)',
    '--color-secundario': '#274C77',
    '--color-acento': '#FFB800',
    '--color-fondo': '#F4F7FC',
    '--filtro-tienda': 'hue-rotate(24deg) saturate(1.1) brightness(0.96)',
    '--filtro-dulce': 'hue-rotate(20deg)',
    '--velo-tienda': 'rgba(16, 52, 166, 0.1)',
    '--sombra-tienda': 'none',
  },
  retrofuturismo: {
    '--color-primario': '#00B4D8',
    '--color-primario-suave': 'rgba(0, 180, 216, 0.15)',
    '--color-secundario': '#FF4D8D',
    '--color-acento': '#FFB800',
    '--color-fondo': '#F4FCFF',
    '--filtro-tienda': 'saturate(1.18) contrast(1.05) brightness(1.02)',
    '--filtro-dulce': 'saturate(1.12) contrast(1.03)',
    '--velo-tienda': 'rgba(0, 180, 216, 0.06)',
    '--sombra-tienda': 'none',
  },
    sameDream: {
    '--color-primario': '#3D3545',
    '--color-primario-suave': 'rgba(61, 53, 69, 0.16)',
    '--color-secundario': '#9A749A',
    '--color-acento': '#B58EB5',
    '--color-fondo': '#F3F1F4',
    '--filtro-tienda':
      'grayscale(1) sepia(1) hue-rotate(252deg) saturate(1.45) brightness(0.58) contrast(1.22)',
    '--filtro-dulce':
      'grayscale(1) sepia(1) hue-rotate(252deg) saturate(1.65) brightness(0.66) contrast(1.25)',
    '--velo-tienda': 'rgba(42, 54, 54, 0.35)',
    '--sombra-tienda': 'inset 0 0 120px rgba(154, 116, 154, 0.45)',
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

             {/* =====================================================================
          1. ESCENA DE CIERRE PARA PC / PANTALLAS GRANDES (TIENDA RETROFUTURISTA)
         ===================================================================== */}
      <div
        id="escena-tienda-pc"
        className="hidden md:block relative mt-20 px-2 pb-0 w-full overflow-hidden"
      >
        <div
          style={{
            maskImage:
              'linear-gradient(to bottom, transparent 0%, black 7%, black 100%), linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, black 7%, black 100%), linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)',
            maskComposite: 'intersect',
            WebkitMaskComposite: 'source-in',
          }}
          className="relative w-full max-w-[1320px] mx-auto aspect-video select-none"
        >
                    {/* Fondo ilustrado de la tienda Sweet Cream adaptado en vivo a la paleta */}
          <img
            src="/images/fondo-tienda.png"
            alt="Interior retrofuturista de Sweet Cream Concepción"
            style={{ filter: 'var(--filtro-tienda, none)' }}
            className="w-full h-full object-cover transition-all duration-700"
          />

                    {/* Velo ambiental y resplandor neón según la temática elegida */}
          <div
            aria-hidden="true"
            style={{
              backgroundColor: 'var(--velo-tienda, transparent)',
              boxShadow: 'var(--sombra-tienda, none)',
            }}
            className="pointer-events-none absolute inset-0 transition-all duration-700 z-10"
          />

          {/* Dulce subida exactamente hasta la primera línea horizontal superior del mesón */}
          <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 bottom-[15.2%] w-[24.2%] z-20">
            {/* Capa base con el color temático (cabello, chaqueta y ambos lentes) */}
            <img
              src="/images/dulce.png"
              alt="Dulce sosteniendo un helado Sweet Cream"
              style={{ filter: 'var(--filtro-dulce, none)' }}
              className="w-full h-auto object-contain drop-shadow-md relative z-0 transition-all duration-700"
            />

            {/* 1. Frente (baja hasta 23% para cubrir la ceja izquierda completa) */}
            <img
              src="/images/dulce.png"
              alt=""
              aria-hidden="true"
              style={{
                clipPath: 'polygon(43% 5%, 56% 5%, 61% 20%, 36% 24%)',
              }}
              className="w-full h-auto object-contain absolute inset-0 z-10 pointer-events-none select-none"
            />

            {/* 2. Nariz completa (ensanchada hasta 56% a la derecha para cubrir la fosa nasal derecha) */}
            <img
              src="/images/dulce.png"
              alt=""
              aria-hidden="true"
              style={{
                clipPath: 'polygon(46% 18%, 52% 18%, 56% 34%, 44% 34%)',
              }}
              className="w-full h-auto object-contain absolute inset-0 z-10 pointer-events-none select-none"
            />

            {/* 3. Mejillas, labios, mentón y cuello (estrechado arriba para no tocar patillas ni cabello) */}
            <img
              src="/images/dulce.png"
              alt=""
              aria-hidden="true"
              style={{
                clipPath:
                  'polygon(33% 27%, 45% 29%, 54% 28%, 65% 24%, 64% 39%, 61% 53%, 39% 53%, 35% 40%)',
              }}
              className="w-full h-auto object-contain absolute inset-0 z-10 pointer-events-none select-none"
            />

            {/* 4. Helado y manos centrales con todos sus dedos */}
            <img
              src="/images/dulce.png"
              alt=""
              aria-hidden="true"
              style={{
                clipPath:
                  'polygon(43% 52%, 57% 52%, 62% 64%, 63% 75%, 65% 96%, 50% 99%, 35% 96%, 37% 75%, 38% 64%)',
              }}
              className="w-full h-auto object-contain absolute inset-0 z-10 pointer-events-none select-none"
            />

            {/* 5. Piel descubierta de ambas muñecas y antebrazos bajo los puños */}
            <img
              src="/images/dulce.png"
              alt=""
              aria-hidden="true"
              style={{
                clipPath:
                  'polygon(23% 77%, 38% 76%, 38% 93%, 22% 93%, 22% 85%, 62% 85%, 62% 76%, 77% 77%, 77% 93%, 62% 93%)',
              }}
              className="w-full h-auto object-contain absolute inset-0 z-10 pointer-events-none select-none"
            />

            {/* Logo interactivo en el vaso = Botón para subir */}
            <a
              href="#contenedor-raiz"
              aria-label="Volver arriba"
              className="pointer-events-auto group absolute z-20 hover:z-30 left-[52%] -translate-x-1/2 bottom-[8.8%] w-[15%] h-[15%] rounded-full flex items-center justify-center transition-transform duration-300 hover:scale-110 active:scale-95"
            >
              <img
                src="/images/logo.png"
                alt="Sweet Cream - Volver arriba"
                className="logo-vaso-dulce w-full h-full rounded-full object-cover group-hover:ring-2 group-hover:ring-[#FFB800] transition-all"
              />
              <span
                style={{ backgroundColor: 'var(--color-primario)' }}
                className="opacity-0 group-hover:opacity-100 group-hover:-translate-y-1 transition-all duration-200 absolute -top-9 text-white text-[11px] font-extrabold px-3 py-1 rounded-full shadow-md whitespace-nowrap"
              >
                ↑ Subir
              </span>
            </a>

            <div
              aria-hidden="true"
              className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[72%] h-2 bg-[#3D230A]/30 blur-xs rounded-full pointer-events-none z-20"
            />
          </div>

        {/* Panel negro mate recortado 1% arriba para fundirse sin tocar las letras */}
          <div
            style={{
              transform: 'rotate(-5.2deg) skewY(-0.5deg)',
              backgroundColor: '#121316',
            }}
            className="absolute right-[2.8%] top-[20.8%] w-[21.8%] h-[32.6%] z-20 rounded-2xl pl-3.5 pr-2.5 pt-2 pb-2 lg:pl-4 lg:pr-3 lg:pt-2.5 lg:pb-2.5 flex flex-col justify-between text-center text-white select-auto"
          >



            <div className="space-y-0.5 lg:space-y-1">
              <p className="font-extrabold text-[10.5px] lg:text-xs xl:text-sm text-[#FF758F] tracking-tight leading-tight">
                Sweet Cream Concepción
              </p>
              <p className="font-bold text-[9px] lg:text-[10.5px] xl:text-xs text-white/95 leading-tight">
                📍 Orompello 563, Concepción
              </p>
              <p className="text-[8px] lg:text-[9.5px] xl:text-[10.5px] text-[#80FFDB] font-semibold leading-tight">
                🕒 Lun–Sáb 12:00–20:30 • Dom 13:00–20:00
              </p>
              <p className="text-[7.5px] lg:text-[9px] xl:text-[10px] text-white/85 leading-tight">
                Heladería artesanal • Débito, Crédito, Efectivo y JUNAEB
              </p>
            </div>

            {/* Botones apilados con un poco más de presencia vertical */}
            <div className="flex flex-col gap-2 lg:gap-2.5 max-w-[85%] mx-auto w-full">
              <a
                href="https://instagram.com/sweetcreamcl/?hl=es-la"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  backgroundImage:
                    'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
                }}
                className="w-full inline-flex items-center justify-center gap-1 text-white font-extrabold text-[8.5px] lg:text-[10.5px] py-1.5 lg:py-2 px-2 rounded-lg shadow-md hover:scale-105 transition"
              >
                📸 Instagram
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
                className="w-full inline-flex items-center justify-center gap-1 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-extrabold text-[8.5px] lg:text-[10.5px] py-1.5 lg:py-2 px-2 rounded-lg shadow-md hover:scale-105 transition"
              >
                💬 WhatsApp
              </a>
            </div>

            <div className="pt-2 lg:pt-2.5 border-t border-white/15 flex flex-col items-center gap-1 w-full">
              <p className="text-[8px] lg:text-[9.5px] text-white/75 leading-none">
                © {new Date().getFullYear()} Sweet Cream Concepción.
              </p>
              <span
                style={{
                  backgroundImage:
                    'linear-gradient(180deg, #F8FAFC 0%, #CBD5E1 52%, #94A3B8 100%)',
                }}
                className="inline-flex items-center justify-center gap-1 border border-white/80 px-2.5 py-0.5 lg:px-3 lg:py-1 rounded-full text-[7px] lg:text-[8.5px] xl:text-[9.5px] font-extrabold tracking-wider uppercase text-[#1E293B] shadow-md whitespace-nowrap"
              >
                Desarrollado por{' '}
                <strong className="text-[#1034A6] font-black">TECHNIUM</strong>
              </span>
            </div>
          </div>
        </div>
      </div>


    {/* =====================================================================
          2. FOOTER CONO DE HELADO EXCLUSIVO PARA CELULARES (100% INTACTO)
         ===================================================================== */}
      <div
        id="footer-movil"
        className="md:hidden relative mt-44 px-2 sm:px-6 pb-0 w-full min-h-[calc(100dvh-156px)] flex flex-col justify-end"
      >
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
          className="relative z-10 w-full max-w-6xl mx-auto flex-1 flex flex-col justify-center text-[#2D232E] pt-15 pb-7 px-4 sm:px-12 text-center rounded-t-3xl shadow-xl"
        >
          {/* Cuello liso con doble borde tubular limpio del barquillo */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute top-0 left-0 right-0 z-10 flex flex-col"
          >
            <div
              style={{
                backgroundImage:
                  'linear-gradient(180deg, #F6D39B 0%, #DF9F50 65%, #BA782B 100%)',
              }}
              className="w-full h-3.5 sm:h-4 rounded-full border-2 border-[#5C3A21] shadow-xs"
            />
            <div
              style={{
                backgroundImage:
                  'linear-gradient(180deg, #EAB977 0%, #D99B4E 100%)',
              }}
              className="w-full h-4 sm:h-5 border-x-2 border-[#5C3A21]"
            />
            <div
              style={{
                backgroundImage:
                  'linear-gradient(180deg, #F3CA8E 0%, #D69546 65%, #B06F24 100%)',
              }}
              className="w-full h-3 sm:h-3.5 rounded-full border-2 border-[#5C3A21] shadow-md"
            />
          </div>

          {/* Papel blanco */}
          <div className="relative z-10 w-full max-w-2xl mx-auto bg-white/95 backdrop-blur-xs rounded-3xl p-6 shadow-md border border-[#C88A3B]/40 space-y-4">
            <div className="space-y-1">
              <p
                style={{ color: 'var(--color-primario)' }}
                className="font-extrabold text-xl"
              >
                Sweet Cream Concepción
              </p>
              <p className="font-bold text-sm text-[#2D232E]">
                Orompello 563, Concepción • Región del Biobío
              </p>
              <p className="text-gray-700 text-xs font-bold">
                Horario: Lun a Sáb 12:00 – 20:30 hrs • Dom 13:00 – 20:00 hrs
              </p>
              <p className="text-gray-600 text-xs">
                Heladería artesanal familiar • Pagos con Débito, Crédito, Efectivo y JUNAEB
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  backgroundImage:
                    'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
                }}
                className="w-full inline-flex items-center justify-center gap-2 text-white font-bold text-xs px-5 py-3 rounded-2xl shadow-md hover:opacity-90 transition"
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
                className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-xs px-5 py-3 rounded-2xl shadow-md transition"
              >
                💬 WhatsApp Directo
              </a>
            </div>

            <div className="pt-1.5 border-t border-white/15 flex flex-col items-center gap-1 w-full">
              <p className="text-[8.5px] lg:text-[10.5px] xl:text-[11px] text-white/75 leading-none">
                © {new Date().getFullYear()} Sweet Cream Concepción.
              </p>
              <span className="inline-flex items-center justify-center gap-1 bg-white/10 border border-white/25 px-3 py-0.5 lg:px-3.5 lg:py-1 rounded-full text-[7.5px] lg:text-[9.5px] xl:text-[10.5px] font-extrabold tracking-wider uppercase text-white whitespace-nowrap">
                Desarrollado por <strong className="text-[#FFB800]">TECHNIUM</strong>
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








