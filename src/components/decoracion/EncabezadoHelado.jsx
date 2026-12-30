/**
 * @fileoverview Encabezado con menú hamburguesa inteligente: en móvil se transforma en bola de helado al final; en PC se oculta suavemente para dejar ver a Dulce en el mostrador.
 * @module components/decoracion/EncabezadoHelado
 */

'use client';

import { useState, useEffect, useRef } from 'react';

const CHISPAS = [
  { top: '26%', left: '24%', rotate: '25deg', color: '#FFB800' },
  { top: '66%', left: '22%', rotate: '-35deg', color: '#2EC4B6' },
  { top: '22%', left: '37%', rotate: '60deg', color: '#FF4D79' },
  { top: '70%', left: '34%', rotate: '15deg', color: '#FFFFFF' },
  { top: '22%', left: '63%', rotate: '-20deg', color: '#FF4D79' },
  { top: '68%', left: '66%', rotate: '40deg', color: '#FFB800' },
  { top: '28%', left: '76%', rotate: '-50deg', color: '#2EC4B6' },
  { top: '64%', left: '78%', rotate: '12deg', color: '#FFFFFF' },
];

export default function EncabezadoHelado() {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [enElFondo, setEnElFondo] = useState(false);
  const [esMovil, setEsMovil] = useState(false);
  const [pasoElBanner, setPasoElBanner] = useState(false);
  const [trucoActivo, setTrucoActivo] = useState(false);

  const menuAbiertoRef = useRef(false);
  const enElFondoRef = useRef(false);

  useEffect(() => {
    menuAbiertoRef.current = menuAbierto;
  }, [menuAbierto]);

  useEffect(() => {
    const verificarPantalla = () => {
      setEsMovil(window.innerWidth < 768);
    };
    verificarPantalla();
    window.addEventListener('resize', verificarPantalla, { passive: true });
    return () => window.removeEventListener('resize', verificarPantalla);
  }, []);

  const cerrarMenu = () => setMenuAbierto(false);

  useEffect(() => {
    const manejarScroll = () => {
      const y = window.scrollY;
      setPasoElBanner(y > 60);

      const posicion = y + window.innerHeight;
      const limite = document.body.offsetHeight - 40;
      const llegoAlFondo = posicion >= limite;

      if (llegoAlFondo && !enElFondoRef.current && menuAbiertoRef.current && window.innerWidth < 768) {
        setTrucoActivo(true);
        setTimeout(() => {
          setMenuAbierto(false);
        }, 550);
        setTimeout(() => {
          setTrucoActivo(false);
        }, 1600);
      } else if (llegoAlFondo && menuAbiertoRef.current && !trucoActivo) {
        setMenuAbierto(false);
      }

      enElFondoRef.current = llegoAlFondo;
      setEnElFondo(llegoAlFondo);
    };

    window.addEventListener('scroll', manejarScroll, { passive: true });
    manejarScroll();
    return () => window.removeEventListener('scroll', manejarScroll);
  }, [trucoActivo]);

  useEffect(() => {
    if (menuAbierto) {
      document.body.classList.add('menu-movil-abierto');
    } else {
      document.body.classList.remove('menu-movil-abierto');
    }
    return () => document.body.classList.remove('menu-movil-abierto');
  }, [menuAbierto]);

  useEffect(() => {
    window.addEventListener('cerrar-menu-movil', cerrarMenu);
    return () => window.removeEventListener('cerrar-menu-movil', cerrarMenu);
  }, []);

  const subirSuavemente = () => {
    cerrarMenu();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Solo en móvil se convierte en bola de helado; en PC se oculta suavemente al llegar al final
  const mostrarBolaMovil = enElFondo && esMovil;
  const ocultarEnPc = enElFondo && !esMovil;

  return (
    <div
      className={`sticky top-0 z-30 px-2 sm:px-4 pt-2 w-full transform-gpu transition-all duration-500 ease-out ${
        ocultarEnPc
          ? 'opacity-0 -translate-y-full pointer-events-none'
          : 'opacity-100 translate-y-0'
      }`}
    >
      <header
        style={{
          backgroundImage:
            'linear-gradient(180deg, var(--color-primario) 0%, var(--color-secundario) 100%)',
        }}
        className={`relative mx-auto shadow-lg transition-all duration-500 ease-out ${
          mostrarBolaMovil
            ? 'max-w-[19rem] sm:max-w-[23rem] rounded-t-[999px] rounded-b-3xl pt-3 pb-1 border-b-4 border-black/15'
            : 'max-w-7xl rounded-t-[2.5rem] rounded-b-none'
        } ${trucoActivo && esMovil ? 'animacion-truco-bola' : ''}`}
      >
        <div
          aria-hidden="true"
          className={`capa-arcoiris-truco pointer-events-none ${
            trucoActivo && esMovil ? 'opacity-100' : 'opacity-0'
          }`}
        />

        <div
          aria-hidden="true"
          className={`absolute inset-0 overflow-hidden pointer-events-none transition-opacity duration-500 ${
            mostrarBolaMovil
              ? 'opacity-100 rounded-t-[999px] rounded-b-3xl'
              : 'opacity-0 rounded-t-[2.5rem]'
          }`}
        >
          {CHISPAS.map((chispa, idx) => (
            <span
              key={idx}
              style={{
                top: chispa.top,
                left: chispa.left,
                backgroundColor: chispa.color,
                transform: `rotate(${chispa.rotate})`,
              }}
              className="absolute w-3.5 h-1.5 rounded-full shadow-xs"
            />
          ))}
        </div> 

                <div
          className={`relative z-10 w-full grid grid-cols-3 items-center transition-all duration-500 ${
            mostrarBolaMovil ? 'px-3 py-4' : 'px-5 md:px-12 py-4 md:py-5'
          }`}
        >
          <div
            className={`flex items-center justify-start transition-all duration-500 ${
              mostrarBolaMovil
                ? 'opacity-0 scale-50 pointer-events-none'
                : 'opacity-100 scale-100'
            }`}
          >
            <a href="#" onClick={cerrarMenu} className="flex items-center gap-2">
              <img
                src="/images/logo.png"
                alt="Logo Sweet Cream Concepción"
                className="w-13 h-13 md:w-18 md:h-18 rounded-full object-cover shadow-md border-2 border-white"
              />
            </a>
          </div>

          <div className="flex items-center justify-center relative min-h-[3rem] md:min-h-[3.75rem]">
            <span
              className={`block font-extrabold text-xl sm:text-4xl md:text-5xl tracking-tight text-white drop-shadow-xs leading-none whitespace-nowrap transition-all duration-300 ${
                mostrarBolaMovil
                  ? 'opacity-0 scale-75 pointer-events-none absolute'
                  : 'opacity-100 scale-100'
              }`}
            >
              Sweet Cream
            </span>

            <button
              type="button"
              onClick={subirSuavemente}
              aria-label="Volver arriba"
              title="Volver arriba"
              className={`group flex flex-col items-center justify-center cursor-pointer transition-all duration-500 ${
                mostrarBolaMovil
                  ? 'opacity-100 scale-105'
                  : 'opacity-0 scale-50 pointer-events-none absolute'
              }`}
            >
              <svg
                viewBox="0 0 64 64"
                className="w-12 h-12 drop-shadow-md group-hover:-translate-y-1 transition-transform"
              >
                <path
                  d="M33 24 C34 13, 43 7, 50 9"
                  fill="none"
                  stroke="#2EC4B6"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                <path
                  d="M46 9 C52 6, 57 10, 53 15 C49 17, 45 13, 46 9 Z"
                  fill="#2EC4B6"
                />
                <circle
                  id="jean-rocha-technium-cherry"
                  cx="31"
                  cy="40"
                  r="17"
                  fill="#E6194B"
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />
                <path
                  d="M22 33 C22 29, 26 27, 29 28"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-white/95 -mt-1 drop-shadow-xs whitespace-nowrap">
                {trucoActivo ? '✨ ¡Sabor Secreto! ↑' : '↑ Subir'}
              </span>
            </button>
          </div>

          <div
            className={`flex items-center justify-end transition-all duration-500 ${
              mostrarBolaMovil
                ? 'opacity-0 scale-50 pointer-events-none'
                : 'opacity-100 scale-100'
            }`}
          >
            <nav className="hidden md:flex items-center gap-5 text-sm font-extrabold text-white">
              <a href="#carta" className="hover:text-[#FFB800] transition drop-shadow-xs">
                Sabores y Carta
              </a>
              <a href="#resenas" className="hover:text-[#FFB800] transition drop-shadow-xs">
                Reseñas
              </a>
              <a href="#faq" className="hover:text-[#FFB800] transition drop-shadow-xs">
                Ubicación
              </a>
            </nav>

            <button
              type="button"
              onClick={() => setMenuAbierto(!menuAbierto)}
              aria-label="Abrir menú de navegación"
              className="md:hidden p-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
            >
              {menuAbierto ? (
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        <svg
          aria-hidden="true"
          viewBox="0 0 1200 42"
          preserveAspectRatio="none"
          style={{ color: 'var(--color-secundario)' }}
          className={`absolute -bottom-[23px] left-0 w-full h-6 fill-current pointer-events-none transition-opacity duration-300 ${
            mostrarBolaMovil ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <path
            id="jean-rocha-technium-cream-drip"
            d="M0,0 L1200,0 L1200,12 C1140,12 1120,38 1060,38 C1000,38 980,10 920,10 C860,10 840,42 770,42 C700,42 680,14 610,14 C540,14 510,36 440,36 C370,36 350,8 280,8 C210,8 190,40 120,40 C60,40 35,14 0,14 Z"
          />
        </svg>
      </header>

      {menuAbierto && !mostrarBolaMovil && (
        <nav
          aria-label="Menú móvil"
          style={{ backgroundColor: 'var(--color-fondo)' }}
          className={`md:hidden max-w-7xl mx-auto pt-8 pb-4 px-4 flex flex-col items-center gap-2 rounded-b-3xl shadow-md transition-all duration-300 ${
            pasoElBanner
              ? 'absolute left-2 right-2 sm:left-4 sm:right-4 top-full z-20'
              : 'relative'
          } ${trucoActivo ? 'animacion-succion-espiral' : ''}`}
        >
          <a
            href="#carta"
            onClick={cerrarMenu}
            style={{
              backgroundColor: 'var(--color-primario-suave)',
              color: 'var(--color-primario)',
              borderColor: 'var(--color-primario)',
            }}
            className="w-full max-w-xl py-1.5 px-4 flex items-center justify-center rounded-full border font-extrabold text-xs shadow-2xs transition hover:opacity-90"
          >
            🍦 Sabores y Carta
          </a>
          <a
            href="#resenas"
            onClick={cerrarMenu}
            style={{
              backgroundColor: 'var(--color-primario-suave)',
              color: 'var(--color-primario)',
              borderColor: 'var(--color-primario)',
            }}
            className="w-full max-w-xl py-1.5 px-4 flex items-center justify-center rounded-full border font-extrabold text-xs shadow-2xs transition hover:opacity-90"
          >
            ⭐ Reseñas
          </a>
          <a
            href="#faq"
            onClick={cerrarMenu}
            style={{
              backgroundColor: 'var(--color-primario-suave)',
              color: 'var(--color-primario)',
              borderColor: 'var(--color-primario)',
            }}
            className="w-full max-w-xl py-1.5 px-4 flex items-center justify-center rounded-full border font-extrabold text-xs shadow-2xs transition hover:opacity-90"
          >
            📍 Ubicación
          </a>
        </nav>
      )}
    </div>
  );
}

