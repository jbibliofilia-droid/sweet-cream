/**
 * @fileoverview Detector global de secuencia de 3 toques (Logo -> Sweet Cream -> Orompello 563) para abrir /admin.
 * @module components/decoracion/AccesoSecretoAdmin
 */

'use client';

import { useEffect, useRef } from 'react';

export default function AccesoSecretoAdmin() {
  const paso = useRef(0);
  const timer = useRef(null);

  useEffect(() => {
    const reiniciar = () => {
      paso.current = 0;
      if (timer.current) clearTimeout(timer.current);
    };

    const detectarToque = (e) => {
      const el = e.target;
      const texto = (el.textContent || '').trim();
      const esLogo = el.tagName === 'IMG' && (el.alt || '').includes('Logo Sweet Cream');
      const esTitulo = texto === 'Sweet Cream';
      const esDireccion = texto.includes('Orompello 563');

      if (esLogo) {
        e.preventDefault();
        reiniciar();
        paso.current = 1;
        timer.current = setTimeout(reiniciar, 10000);
      } else if (esTitulo && paso.current === 1) {
        paso.current = 2;
      } else if (esDireccion && paso.current === 2) {
        reiniciar();
        window.open('/admin', '_blank', 'noopener,noreferrer');
      } else {
        reiniciar();
      }
    };

    document.addEventListener('click', detectarToque, true);
    return () => {
      document.removeEventListener('click', detectarToque, true);
      reiniciar();
    };
  }, []);

  return null;
}
