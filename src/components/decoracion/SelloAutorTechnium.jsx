/**
 * ============================================================================
 * FIRMA DIGITAL Y EASTER EGG DE AUTORÍA
 * AUTOR: Jean Rocha — TECHNIUM
 * ============================================================================
 */

'use client';

import { useEffect, useState } from 'react';

const SECUENCIA_SECRETA = 'max c c black';

export default function SelloAutorTechnium() {
  const [mostrarCertificado, setMostrarCertificado] = useState(false);

  // 1. Firma Max C. C. Black en la consola del navegador (F12)
      useEffect(() => {
    const arteAsintota = `
   █████╗ ███████╗██╗███╗   ██╗████████╗ ██████╗ ████████╗ █████╗ 
  ██╔══██╗██╔════╝██║████╗  ██║╚══██╔══╝██╔═══██╗╚══██╔══╝██╔══██╗
  ███████║███████╗██║██╔██╗ ██║   ██║   ██║   ██║   ██║   ███████║
  ═══════════════╡  M A X   C .   C .   B L A C K  ╞═══════════════
  ██╔══██║╚════██║██║██║╚██╗██║   ██║   ██║   ██║   ██║   ██╔══██║
  ██║  ██║███████║██║██║ ╚████║   ██║   ╚██████╔╝   ██║   ██║  ██║
  ╚═╝  ╚═╝╚══════╝╚═╝╚═╝  ╚═══╝   ╚═╝    ╚═════╝    ╚═╝   ╚═╝  ╚═╝
    `;

    console.log(
      `%c${arteAsintota}\n%c🍦 SWEET CREAM CONCEPCIÓN %c\nArquitectura, Diseño & Seguridad por %cJean Rocha — TECHNIUM%c\nTodos los derechos reservados © 2026`,
      'color: #FF4D79; font-weight: bold; font-family: monospace;',
      'background: #1034A6; color: #FFFFFF; font-size: 14px; font-weight: bold; padding: 6px 12px; border-radius: 8px;',
      'color: #555555; font-size: 12px; margin-top: 4px;',
      'color: #1034A6; font-size: 13px; font-weight: 900;',
      'color: #888888; font-size: 11px;'
    );
  }, []);

  // 2. Detector de palabra clave "max c c black" en el teclado
  useEffect(() => {
    let buffer = '';

    const manejarTecla = (e) => {
      // Ignorar si el usuario está escribiendo dentro de un input o textarea
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.target?.isContentEditable) {
        return;
      }

      if (e.key.length === 1) {
        buffer = (buffer + e.key.toLowerCase()).slice(-SECUENCIA_SECRETA.length);
        if (buffer === SECUENCIA_SECRETA) {
          setMostrarCertificado(true);
          buffer = '';
        }
      }
    };

    window.addEventListener('keydown', manejarTecla);
    return () => window.removeEventListener('keydown', manejarTecla);
  }, []);

  if (!mostrarCertificado) return null;

  return (
    <div
      onClick={() => setMostrarCertificado(false)}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4 animate-fadeIn"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-md w-full bg-[#0F172A] text-white border-2 border-[#38BDF8]/40 rounded-3xl p-7 shadow-2xl text-center space-y-4"
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#38BDF8]/15 border border-[#38BDF8]/30 text-[#38BDF8] text-[11px] font-extrabold tracking-widest uppercase">
          ✦ Firma de Autor Verificada
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          Jean Rocha
        </h2>
        <p className="text-xs font-extrabold tracking-[0.25em] uppercase text-[#FFB800] -mt-2">
          TECHNIUM • SOFTWARE ARCHITECTURE
        </p>

        <div className="h-px w-24 mx-auto bg-white/15 my-2" />

        <p className="text-sm text-slate-300 leading-relaxed">
          Plataforma diseñada, programada y blindada artesanalmente desde cero para{' '}
          <strong className="text-white">Sweet Cream Concepción</strong>.
        </p>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-3 text-xs text-slate-400 font-mono">
          DNA-HASH: SC-2026-JR-TECHNIUM-CL
        </div>

        <button
          type="button"
          onClick={() => setMostrarCertificado(false)}
          className="mt-2 w-full py-2.5 px-5 rounded-xl bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#0F172A] font-extrabold text-sm transition cursor-pointer"
        >
          Cerrar Sello
        </button>
      </div>
    </div>
  );
}
