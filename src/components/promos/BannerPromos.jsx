/**
 * @fileoverview Banner dinámico inmóvil al cargar (SSR) con resaltado exacto de producto.
 * @module components/promos/BannerPromos
 */

'use client';

import { useState, useEffect } from 'react';
import { TEMAS_BANNER } from '@/data/temasBanner';

const PROMO_INICIAL = [
  {
    id: 'promo-verano',
    etiqueta: 'Especial Verano',
    titulo: '¡Canastillo Gigante + Topping extra gratis todos los miércoles!',
    detalle: 'Válido pagando con JUNAEB, débito o efectivo en Orompello 563.',
    colorFondo: 'verano',
    productoId: '',
  },
];

export default function BannerPromos({ promosIniciales = [] }) {
  const [promos, setPromos] = useState(
    promosIniciales.length > 0 ? promosIniciales : PROMO_INICIAL
  );
  const [indice, setIndice] = useState(0);

  useEffect(() => {
    const cargarPromos = () => {
      fetch('/api/promociones')
        .then((res) => res.json())
        .then((data) => {
          if (data.promociones && data.promociones.length > 0) {
            setPromos(data.promociones);
          }
        })
        .catch(() => {});
    };

    const intervalo = setInterval(cargarPromos, 8000);
    return () => clearInterval(intervalo);
  }, []);

  const promoActual = promos[indice] || promos[0];
  const tema = TEMAS_BANNER[promoActual.colorFondo] || TEMAS_BANNER.verano;

  const siguientePromo = () => {
    setIndice((prev) => (prev + 1) % promos.length);
  };

  return (
    <section aria-label="Promociones y descuentos especiales" className="w-full px-4 pt-6 max-w-6xl mx-auto">
      <div
        style={{
          backgroundImage:
            'linear-gradient(135deg, var(--color-primario) 0%, var(--color-secundario) 100%)',
        }}
        className="relative overflow-hidden border-2 border-white/30 text-white rounded-3xl p-5 md:px-8 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4 transition-all duration-500"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none select-none absolute -right-2 -top-3 text-5xl md:text-6xl opacity-25 rotate-12"
        >
          {tema.decoracion}
        </span>

        <div className="relative z-10 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full mb-1.5">
            <span>{tema.decoracion}</span>
            <span>{promoActual.etiqueta}</span>
          </div>
          <h2 className="text-lg md:text-xl font-extrabold leading-snug drop-shadow-sm">
            {promoActual.titulo}
          </h2>
          <p className="text-xs md:text-sm text-white/95 mt-0.5">{promoActual.detalle}</p>
        </div>

        <div className="relative z-10 flex items-center gap-3 shrink-0">
          <a
            href={promoActual.productoId ? `#producto-${promoActual.productoId}` : '#carta'}
            onClick={() => {
              document.documentElement.classList.remove('menu-movil-abierto');
              window.dispatchEvent(new Event('cerrar-menu-movil'));
              if (promoActual.productoId) {
                window.dispatchEvent(
                  new CustomEvent('destacar-producto', { detail: promoActual.productoId })
                );
              }
            }}
            className="bg-white text-[#2D232E] hover:bg-[#FFF9F2] font-bold text-xs md:text-sm px-4 py-2.5 rounded-xl shadow-sm transition"
          >
            Aprovechar Promo
          </a>

          {promos.length > 1 && (
            <button
              type="button"
              onClick={siguientePromo}
              aria-label="Ver siguiente promoción"
              className="bg-black/25 hover:bg-black/35 text-white font-bold text-xs px-3 py-2.5 rounded-xl transition cursor-pointer"
            >
              Siguiente →
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
