/**
 * @fileoverview Encabezado con menú hamburguesa estilo etiquetas, chispas al final de la página y botón de cereza para subir.
 * @module components/decoracion/EncabezadoHelado
 */

'use client';

import { useState, useEffect } from 'react';

const CHISPAS = [
  { top: '18%', left: '22%', rotate: '25deg', color: '#FFB800' },
  { top: '68%', left: '26%', rotate: '-35deg', color: '#2EC4B6' },
  { top: '24%', left: '34%', rotate: '60deg', color: '#FF4D79' },
  { top: '72%', left: '38%', rotate: '15deg', color: '#FFFFFF' },
  { top: '20%', left: '62%', rotate: '-20deg', color: '#FF4D79' },
  { top: '70%', left: '66%', rotate: '40deg', color: '#FFB800' },
  { top: '26%', left: '74%', rotate: '-50deg', color: '#2EC4B6' },
  { top: '65%', left: '78%', rotate: '12deg', color: '#FFFFFF' },
];

export default function EncabezadoHelado() {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [enElFondo, setEnElFondo] = useState(false);

  const cerrarMenu = () => setMenuAbierto(false);

  useEffect(() => {
    const manejarScroll = () => {
      const posicion = window.scrollY + window.innerHeight;
      const limite = document.body.offsetHeight - 40;
      setEnElFondo(posicion >= limite);
    };

    window.addEventListener('scroll', manejarScroll, { passive: true });
    return () => window.removeEventListener('scroll', manejarScroll);
  }, []);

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

  return (
    <div
      className={`${
        menuAbierto ? 'relative' : 'sticky top-0'
      } z-20 px-2 sm:px-4 pt-2 w-full transform-gpu`}
    >
      <header
        style={{
          backgroundImage:
            'linear-gradient(180deg, var(--color-primario) 0%, var(--color-secundario) 100%)',
        }}
        className="relative max-w-7xl mx-auto rounded-t-[2.5rem] rounded-b-none shadow-lg"
      >
        <div
          aria-hidden="true"
          className={`absolute inset-0 overflow-hidden rounded-t-[2.5rem] rounded-b-none pointer-events-none transition-opacity duration-500 ${
            enElFondo ? 'opacity-100' : 'opacity-0'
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

        <div className="relative z-10 w-full px-5 md:px-12 py-4 md:py-5 grid grid-cols-3 items-center">
          <div className="flex items-center justify-start">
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
                enElFondo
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
              className={`group flex flex-col items-center justify-center cursor-pointer transition-all duration-300 ${
                enElFondo
                  ? 'opacity-100 scale-100'
                  : 'opacity-0 scale-50 pointer-events-none absolute'
              }`}
            >
              <svg
                viewBox="0 0 64 64"
                className="w-11 h-11 md:w-13 md:h-13 drop-shadow-md group-hover:-translate-y-1 transition-transform"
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
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-white/95 -mt-1 drop-shadow-xs">
                ↑ Subir
              </span>
            </button>
          </div>

          <div className="flex items-center justify-end">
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
          className="absolute -bottom-[23px] left-0 w-full h-6 fill-current pointer-events-none"
        >
          <path
            id="jean-rocha-technium-cream-drip"
            d="M0,0 L1200,0 L1200,12 C1140,12 1120,38 1060,38 C1000,38 980,10 920,10 C860,10 840,42 770,42 C700,42 680,14 610,14 C540,14 510,36 440,36 C370,36 350,8 280,8 C210,8 190,40 120,40 C60,40 35,14 0,14 Z"
          />
        </svg>
      </header>

      {menuAbierto && (
        <nav
          aria-label="Menú móvil"
          style={{ backgroundColor: 'var(--color-fondo)' }}
          className="md:hidden max-w-7xl mx-auto pt-8 pb-4 px-4 flex flex-col items-center gap-2 rounded-b-3xl shadow-md"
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
