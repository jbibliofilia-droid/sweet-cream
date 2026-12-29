/**
 * @fileoverview Encabezado con menú hamburguesa desplegable estilo copos de helado en móvil.
 * @module components/decoracion/EncabezadoHelado
 */

'use client';

import { useState } from 'react';

export default function EncabezadoHelado() {
  const [menuAbierto, setMenuAbierto] = useState(false);

  const cerrarMenu = () => setMenuAbierto(false);

  return (
    <div className="sticky top-0 z-20 px-2 sm:px-4 pt-2 w-full">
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

        {/* Acordeón estilo Copos de Helado (Empuja el banner hacia abajo al abrirse) */}
        {menuAbierto && (
          <nav className="md:hidden px-4 pb-5 pt-2 flex flex-col gap-2.5">
            <a
              href="#carta"
              onClick={cerrarMenu}
              style={{ color: 'var(--color-primario)' }}
              className="w-full py-3.5 px-5 bg-white hover:bg-white/95 font-extrabold text-sm text-center rounded-t-[1.75rem] rounded-b-xl shadow-md border-b-4 border-black/10 transition"
            >
              🍦 Sabores y Carta
            </a>
            <a
              href="#resenas"
              onClick={cerrarMenu}
              style={{ color: 'var(--color-primario)' }}
              className="w-full py-3.5 px-5 bg-white hover:bg-white/95 font-extrabold text-sm text-center rounded-t-[1.75rem] rounded-b-xl shadow-md border-b-4 border-black/10 transition"
            >
              ⭐ Reseñas
            </a>
            <a
              href="#faq"
              onClick={cerrarMenu}
              style={{ color: 'var(--color-primario)' }}
              className="w-full py-3.5 px-5 bg-white hover:bg-white/95 font-extrabold text-sm text-center rounded-t-[1.75rem] rounded-b-xl shadow-md border-b-4 border-black/10 transition"
            >
              📍 Ubicación
            </a>
          </nav>
        )}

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
    </div>
  );
}
