/**
 * @fileoverview Encabezado con menú hamburguesa desplegable debajo de la crema estilo píldora.
 * @module components/decoracion/EncabezadoHelado
 */

'use client';

import { useState } from 'react';

export default function EncabezadoHelado() {
  const [menuAbierto, setMenuAbierto] = useState(false);

  const cerrarMenu = () => setMenuAbierto(false);

  return (
    <div className="sticky top-0 z-20 px-2 sm:px-4 pt-2 w-full">
      {/* Encabezado Principal (Siempre compacto con su borde de crema abajo) */}
      <header
        style={{
          backgroundImage:
            'linear-gradient(135deg, var(--color-primario) 0%, var(--color-secundario) 100%)',
        }}
        className="relative max-w-7xl mx-auto rounded-t-[2.5rem] rounded-b-2xl shadow-lg"
      >
        <div className="w-full px-5 md:px-12 py-4 md:py-5 grid grid-cols-3 items-center">
          {/* Logo izquierda */}
          <div className="flex items-center justify-start">
            <a href="#" onClick={cerrarMenu} className="flex items-center gap-2">
              <img
                src="/images/logo.png"
                alt="Logo Sweet Cream Concepción"
                className="w-13 h-13 md:w-18 md:h-18 rounded-full object-cover shadow-md border-2 border-white"
              />
            </a>
          </div>

          {/* Título central */}
          <div className="text-center">
            <span className="block font-extrabold text-xl sm:text-4xl md:text-5xl tracking-tight text-white drop-shadow-xs leading-none whitespace-nowrap">
              Sweet Cream
            </span>
          </div>

          {/* Navegación PC + Botón Hamburguesa Celular */}
          <div className="flex items-center justify-end">
            {/* Menú normal solo en PC/Tablet */}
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

            {/* Botón hamburguesa solo en celular */}
            <button
              type="button"
              onClick={() => setMenuAbierto(!menuAbierto)}
              aria-label="Abrir menú de navegación"
              className="md:hidden p-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
            >
              {menuAbierto ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Borde crema derretida inferior */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 42"
          preserveAspectRatio="none"
          style={{ color: 'var(--color-secundario)' }}
          className="absolute -bottom-5 left-0 w-full h-6 fill-current pointer-events-none"
        >
          <path d="M0,0 L1200,0 L1200,12 C1140,12 1120,38 1060,38 C1000,38 980,10 920,10 C860,10 840,42 770,42 C700,42 680,14 610,14 C540,14 510,36 440,36 C370,36 350,8 280,8 C210,8 190,40 120,40 C60,40 35,14 0,14 Z" />
        </svg>
      </header>

      {/* Acordeón debajo del encabezado (mismo tamaño y forma de las etiquetas Orompello / JUNAEB / Horarios) */}
      {menuAbierto && (
        <nav
          aria-label="Menú móvil"
          style={{ backgroundColor: 'var(--color-fondo)' }}
          className="md:hidden pt-7 pb-3 px-4 flex flex-col items-center gap-2 rounded-b-3xl shadow-md border-b border-black/5"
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
