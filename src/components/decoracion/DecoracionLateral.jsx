/**
 * @fileoverview Decoración festiva lateral y sincronización en vivo de la paleta de colores.
 * @module components/decoracion/DecoracionLateral
 */

'use client';

import { useState, useEffect } from 'react';

const PALETAS_COLOR = {
  frambuesa: {
    primario: '#FF4D79',
    suave: 'rgba(255, 77, 121, 0.14)',
    secundario: '#FF758F',
    acento: '#2EC4B6',
    fondo: '#FFF9F2',
  },
  pistacho: {
    primario: '#1A8A7E',
    suave: 'rgba(26, 138, 126, 0.14)',
    secundario: '#2EC4B6',
    acento: '#FFB800',
    fondo: '#F4FBF9',
  },
  mango: {
    primario: '#F77F00',
    suave: 'rgba(247, 127, 0, 0.14)',
    secundario: '#FCBF49',
    acento: '#2EC4B6',
    fondo: '#FFFDF5',
  },
  chocolate: {
    primario: '#5C3A21',
    suave: 'rgba(92, 58, 33, 0.14)',
    secundario: '#8D5B4C',
    acento: '#D49A42',
    fondo: '#FAF5F0',
  },
  arandano: {
    primario: '#5A189A',
    suave: 'rgba(90, 24, 154, 0.14)',
    secundario: '#9D4EDD',
    acento: '#FF4D79',
    fondo: '#F9F5FF',
  },
    egipcio: {
    primario: '#1034A6',
    suave: 'rgba(16, 52, 166, 0.14)',
    secundario: '#274C77',
    acento: '#FFB800',
    fondo: '#F4F7FC',
  },
};

const DETALLES_TEMA = {
  fiestasPatrias: { elementos: ['🇨🇱', '🪁', '🌺', '🎉', '🇨🇱', '🪁'], colorAcento: '#D52B1E' },
  halloween: { elementos: ['🎃', '🦇', '🕷️', '👻', '🎃', '🦇'], colorAcento: '#FF6D00' },
  navidad: { elementos: ['🎄', '❄️', '🎁', '🔔', '❄️', '⭐'], colorAcento: '#2D6A4F' },
  finDeAno: { elementos: ['✨', '🥂', '🎆', '⭐', '✨', '🎊'], colorAcento: '#D4AF37' },
  enamorados: { elementos: ['💖', '💘', '🌹', '🍫', '💕', '✨'], colorAcento: '#FF4D6D' },
  aniversario: { elementos: ['🎂', '🎈', '🥳', '🎊', '🍦', '✨'], colorAcento: '#8338EC' },
  diaFamilia: { elementos: ['🎈', '🍭', '🌟', '🧸', '🍦', '🎉'], colorAcento: '#2EC4B6' },
};

export default function DecoracionLateral({ temaInicial = 'normal' }) {
  const [tema, setTema] = useState(temaInicial);

  useEffect(() => {
    const sincronizarApariencia = async () => {
      try {
        const res = await fetch('/api/decoracion');
        const data = await res.json();
        if (data.tema) setTema(data.tema);

        const p = PALETAS_COLOR[data.paleta] || PALETAS_COLOR.frambuesa;
        const elementos = [document.documentElement, document.getElementById('contenedor-raiz')];
        elementos.forEach((el) => {
          if (!el) return;
          el.style.setProperty('--color-primario', p.primario);
          el.style.setProperty('--color-primario-suave', p.suave);
          el.style.setProperty('--color-secundario', p.secundario);
          el.style.setProperty('--color-acento', p.acento);
          el.style.setProperty('--color-fondo', p.fondo);
        });
      } catch {}
    };

    sincronizarApariencia();
    const intervalo = setInterval(sincronizarApariencia, 6000);
    return () => clearInterval(intervalo);
  }, []);


  if (tema === 'normal' || !DETALLES_TEMA[tema]) return null;

  const { elementos, colorAcento } = DETALLES_TEMA[tema];

  return (
    <div
      aria-hidden="true"
      className="hidden xl:block fixed inset-0 pointer-events-none select-none z-10 overflow-hidden"
    >
      {tema === 'halloween' ? (
        <svg
          viewBox="0 0 160 160"
          className="absolute top-0 left-0 w-40 h-40 text-[#2D232E]/20 stroke-current fill-none"
          strokeWidth="1.5"
        >
          <path d="M0,0 L150,40 M0,0 L125,95 M0,0 L85,135 M0,0 L35,155" />
          <path d="M38,10 Q32,28 22,36 Q12,42 9,40" />
          <path d="M75,20 Q62,55 42,68 Q22,80 18,78" />
          <path d="M115,30 Q95,82 65,102 Q35,120 27,118" />
        </svg>
      ) : (
        <svg viewBox="0 0 180 90" className="absolute top-0 left-0 w-44 h-24 opacity-40">
          <path d="M0,10 Q90,55 180,5" stroke={colorAcento} strokeWidth="2.5" fill="none" />
          <polygon points="25,22 45,28 32,45" fill={colorAcento} />
          <polygon points="75,34 95,35 84,53" fill="#FFB800" />
          <polygon points="125,25 145,20 138,40" fill={colorAcento} />
        </svg>
      )}

      <svg
        viewBox="0 0 180 90"
        className="absolute top-0 right-0 w-44 h-24 opacity-40 scale-x-[-1]"
      >
        <path d="M0,10 Q90,55 180,5" stroke={colorAcento} strokeWidth="2.5" fill="none" />
        <polygon points="25,22 45,28 32,45" fill={colorAcento} />
        <polygon points="75,34 95,35 84,53" fill="#FFB800" />
        <polygon points="125,25 145,20 138,40" fill={colorAcento} />
      </svg>

      <div className="absolute top-36 bottom-20 left-5 flex flex-col justify-between items-center opacity-55 text-3xl">
        {elementos.slice(0, 3).map((icono, idx) => (
          <span key={idx} className={idx % 2 === 0 ? '-rotate-12' : 'rotate-12 translate-x-2'}>
            {icono}
          </span>
        ))}
      </div>

      <div className="absolute top-44 bottom-24 right-5 flex flex-col justify-between items-center opacity-55 text-3xl">
        {elementos.slice(3, 6).map((icono, idx) => (
          <span key={idx} className={idx % 2 === 0 ? 'rotate-12' : '-rotate-12 -translate-x-2'}>
            {icono}
          </span>
        ))}
      </div>
    </div>
  );
}
