/**
 * @fileoverview Cremallera gigante y candado holográfico en modo sigilo total (sin pistas visuales).
 * @module components/decoracion/BovedaCierreAdmin
 */

'use client';

import { useState, useEffect, useRef } from 'react';

function reproducirEfecto(tipo) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    if (tipo === 'romper-candado') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(720, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(85, ctx.currentTime + 0.28);
      gain.gain.setValueAtTime(0.32, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.32);
    } else if (tipo === 'cremallera') {
      const duracion = 1.1;
      const pasos = 38;
      for (let i = 0; i < pasos; i++) {
        const t = ctx.currentTime + (i / pasos) * duracion;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(880 + i * 24, t);
        gain.gain.setValueAtTime(0.15, t);
        gain.gain.exponentialRampToValueAtTime(0.005, t + 0.025);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.028);
      }
    }
  } catch {}
}

export default function BovedaCierreAdmin({ fase, alDesbloquear, alBloquear }) {
  const [palabra, setPalabra] = useState('');
  const [segundos, setSegundos] = useState(10);
  const [candadoRoto, setCandadoRoto] = useState(false);
  const [progresoApertura, setProgresoApertura] = useState(0);
  const inputInvisibleRef = useRef(null);

  useEffect(() => {
    if (fase !== 'reto') return;

    setSegundos(10);
    setPalabra('');
    const focoTimer = setTimeout(() => inputInvisibleRef.current?.focus(), 50);

    const reloj = setInterval(() => {
      setSegundos((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    return () => {
      clearTimeout(focoTimer);
      clearInterval(reloj);
    };
  }, [fase]);

  useEffect(() => {
    if (fase === 'reto' && segundos === 0) {
      alBloquear();
    }
  }, [segundos, fase, alBloquear]);

  const verificarPalabraClave = async (e) => {
    e.preventDefault();
    if (fase !== 'reto' || candadoRoto) return;

    try {
      const res = await fetch('/api/admin-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ etapa: 'palabra', palabra }),
      });
      const data = await res.json();

      if (res.ok && data.autorizado) {
        reproducirEfecto('romper-candado');
        setCandadoRoto(true);

        setTimeout(() => {
          reproducirEfecto('cremallera');
          const inicio = performance.now();
          const duracionMs = 1150;

          const animarCierre = (ahora) => {
            const p = Math.min(100, ((ahora - inicio) / duracionMs) * 100);
            setProgresoApertura(p);
            if (p < 100) {
              requestAnimationFrame(animarCierre);
            } else {
              alDesbloquear();
            }
          };
          requestAnimationFrame(animarCierre);
        }, 420);
      } else {
        setPalabra('');
        alBloquear();
      }
    } catch {
      alBloquear();
    }
  }; 

    const aperturaLateral = progresoApertura * 0.52;
  const posicionCursorY = 12 + progresoApertura * 0.85;

  return (
    <div
      onClick={() => fase === 'reto' && inputInvisibleRef.current?.focus()}
      className="relative overflow-hidden rounded-3xl flex-1 min-h-0 flex flex-col items-center justify-start pt-0 select-none"
    >
      {/* Telón Izquierdo en diagonal V */}
      <div
        style={{
          clipPath: `polygon(0% 0%, ${50 - aperturaLateral}% 0%, 50% ${posicionCursorY}%, 50% 100%, 0% 100%)`,
        }}
        className="absolute inset-0 bg-gradient-to-br from-[#F4F7FC] via-[#EBF0FA] to-[#DCE5F7] pointer-events-none"
      />

      {/* Telón Derecho en diagonal V */}
      <div
        style={{
          clipPath: `polygon(${50 + aperturaLateral}% 0%, 100% 0%, 100% 100%, 50% 100%, 50% ${posicionCursorY}%)`,
        }}
        className="absolute inset-0 bg-gradient-to-bl from-[#F4F7FC] via-[#EBF0FA] to-[#DCE5F7] pointer-events-none"
      />

      {/* Campo invisible activo en silencio */}
      {fase === 'reto' && !candadoRoto && (
        <form onSubmit={verificarPalabraClave} className="absolute opacity-0 pointer-events-none">
          <input
            ref={inputInvisibleRef}
            type="password"
            autoFocus
            autoComplete="off"
            value={palabra}
            onChange={(e) => setPalabra(e.target.value)}
            aria-label="Campo de seguridad"
            className="w-1 h-1"
          />
        </form>
      )}

      {/* Cremallera Gigante y Candado Holográfico Azul Egipcio */}
      <svg
        viewBox="0 0 400 565"
        className="relative z-10 w-72 h-full -mt-1 overflow-visible drop-shadow-xl"
        aria-label="Cremallera de seguridad"
      >
        <defs>
          <filter id="brilloNeonEgipcio" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="gradCandadoEgipcio" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00B4D8" />
            <stop offset="50%" stopColor="#1034A6" />
            <stop offset="100%" stopColor="#03045E" />
          </linearGradient>
        </defs>

        {[...Array(24)].map((_, idx) => {
          const yBase = 16 + idx * 22;
          const pctY = (yBase / 580) * 100;
          const yaPaso = posicionCursorY > pctY;
          const desplazamientoX = yaPaso ? (posicionCursorY - pctY) * 2.1 : 0;
          const rotacion = yaPaso ? Math.min(38, (posicionCursorY - pctY) * 0.9) : 0;

          return (
            <g key={idx}>
              <rect
                x={178 - desplazamientoX}
                y={yBase}
                width="20"
                height="13"
                rx="4"
                transform={`rotate(${-rotacion} ${188 - desplazamientoX} ${yBase + 6.5})`}
                fill="#4A77D4"
                stroke="#1B263B"
                strokeWidth="3"
              />
              <rect
                x={202 + desplazamientoX}
                y={yBase + 10}
                width="20"
                height="13"
                rx="4"
                transform={`rotate(${rotacion} ${212 + desplazamientoX} ${yBase + 16.5})`}
                fill="#1034A6"
                stroke="#1B263B"
                strokeWidth="3"
              />
            </g>
          );
        })}

        <g transform={`translate(0, ${-14 + progresoApertura * 4.3})`}>
          <rect
            x="174"
            y="22"
            width="52"
            height="62"
            rx="12"
            fill="#5C85D6"
            stroke="#1B263B"
            strokeWidth="4"
          />
          <rect x="193" y="34" width="14" height="22" rx="4" fill="#1B263B" />
          <path
            d="M180,78 L220,78 L226,136 C226,148 174,148 174,136 Z"
            fill="#8FAADC"
            stroke="#1B263B"
            strokeWidth="4"
          />
          <circle cx="200" cy="122" r="9" fill="#F4F7FC" stroke="#1B263B" strokeWidth="3.5" />
        </g>

        <g
          transform="translate(0, -14)"
          filter="url(#brilloNeonEgipcio)"
          className={`transition-all duration-500 origin-center ${
            candadoRoto ? 'opacity-0 scale-150' : 'opacity-100 scale-100'
          }`}
        >
          <path
            d="M166,138 L166,104 C166,76 234,76 234,104 L234,138"
            fill="none"
            stroke="#00B4D8"
            strokeWidth="14"
            strokeLinecap="round"
          />
          <rect
            x="144"
            y="134"
            width="112"
            height="98"
            rx="20"
            fill="url(#gradCandadoEgipcio)"
            stroke="#00E5FF"
            strokeWidth="4"
          />
          <path
            d="M158,155 L178,155 L184,165 M242,155 L222,155 L216,165 M158,208 L180,208 L188,198 M242,208 L220,208 L212,198"
            fill="none"
            stroke="#00E5FF"
            strokeWidth="2"
            opacity="0.75"
          />
          <circle cx="200" cy="173" r="11" fill="#00E5FF" />
          <path d="M194,178 L206,178 L210,204 L190,204 Z" fill="#00E5FF" />
        </g>

        {candadoRoto && (
          <g filter="url(#brilloNeonEgipcio)" className="transition-all duration-700 opacity-0">
            <polygon points="120,120 148,132 132,155" fill="#00E5FF" />
            <polygon points="275,115 295,138 265,148" fill="#1034A6" />
            <polygon points="115,210 142,202 135,232" fill="#1034A6" />
            <polygon points="272,205 296,220 266,236" fill="#00E5FF" />
          </g>
        )}
      </svg>
    </div>
  );
}

