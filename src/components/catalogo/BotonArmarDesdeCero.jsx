/**
 * @fileoverview Botón de portada que abre el personalizador de helados desde cero.
 * @module components/catalogo/BotonArmarDesdeCero
 */

'use client';

export default function BotonArmarDesdeCero() {
  const abrirCreador = () => {
    const seccionCarta = document.getElementById('carta');
    if (seccionCarta) {
      seccionCarta.scrollIntoView({ behavior: 'smooth' });
    }
    window.dispatchEvent(new CustomEvent('abrir-personalizador-cero'));
  };

  return (
    <button
      type="button"
      onClick={abrirCreador}
      style={{
        borderColor: 'var(--color-primario)',
        color: 'var(--color-primario)',
      }}
      className="w-full flex items-center justify-center bg-white hover:bg-gray-50 border-2 font-bold px-7 py-3.5 rounded-2xl shadow-sm transition cursor-pointer"
    >
      ✨ Armar mi Helado desde Cero
    </button>
  );
}
