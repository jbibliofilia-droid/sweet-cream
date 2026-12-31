/**
 * @fileoverview Protector de pantalla interactivo (modo reposo 5 min) con precios en vivo en los carteles de la fachada.
 * @module components/decoracion/ProtectorPantallaKiosco
 */

'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

const TIEMPO_INACTIVIDAD_MS = 5 * 60 * 1000; // 5 minutos exactos

export default function ProtectorPantallaKiosco({
  activoInicial = false,
  productosIniciales = [],
  saboresIniciales = [],
  cartelIzqIdInicial = '',
  cartelDerIdInicial = '',
}) {
  const [modoKioscoActivo, setModoKioscoActivo] = useState(activoInicial);
  const [enReposo, setEnReposo] = useState(false);
  const [productos, setProductos] = useState(productosIniciales);
  const [sabores, setSabores] = useState(saboresIniciales);
  const [cartelIzqId, setCartelIzqId] = useState(cartelIzqIdInicial);
  const [cartelDerId, setCartelDerId] = useState(cartelDerIdInicial);

  const temporizadorRef = useRef(null);

  const sincronizarDatos = useCallback(async () => {
    try {
      const [resDeco, resProds, resSabores] = await Promise.all([
        fetch('/api/decoracion'),
        fetch('/api/productos'),
        fetch('/api/sabores'),
      ]);
      const dataDeco = await resDeco.json();
      const dataProds = await resProds.json();
      const dataSabores = await resSabores.json();

      if (typeof dataDeco.kioscoActivo === 'boolean') {
        setModoKioscoActivo(dataDeco.kioscoActivo);
      }
      if (dataDeco.cartelIzqId !== undefined) setCartelIzqId(dataDeco.cartelIzqId);
      if (dataDeco.cartelDerId !== undefined) setCartelDerId(dataDeco.cartelDerId);
      if (dataProds.productos) setProductos(dataProds.productos);
      if (dataSabores.sabores) setSabores(dataSabores.sabores);
    } catch {}
  }, []);

  const activarReposo = useCallback(() => {
    setEnReposo(true);
    sincronizarDatos();
    window.dispatchEvent(new CustomEvent('reiniciar-tienda-kiosco'));
  }, [sincronizarDatos]);

  const reiniciarTemporizador = useCallback(() => {
    if (temporizadorRef.current) clearTimeout(temporizadorRef.current);
    if (!modoKioscoActivo || enReposo) return;

    temporizadorRef.current = setTimeout(() => {
      activarReposo();
    }, TIEMPO_INACTIVIDAD_MS);
  }, [modoKioscoActivo, enReposo, activarReposo]);

  useEffect(() => {
    if (!modoKioscoActivo) {
      setEnReposo(false);
      if (temporizadorRef.current) clearTimeout(temporizadorRef.current);
      return;
    }

    reiniciarTemporizador();

    const eventosActividad = ['pointerdown', 'touchstart', 'mousemove', 'keydown', 'scroll'];
    const manejarActividad = () => {
      if (!enReposo) reiniciarTemporizador();
    };

    eventosActividad.forEach((ev) =>
      window.addEventListener(ev, manejarActividad, { passive: true })
    );

    return () => {
      if (temporizadorRef.current) clearTimeout(temporizadorRef.current);
      eventosActividad.forEach((ev) => window.removeEventListener(ev, manejarActividad));
    };
  }, [modoKioscoActivo, enReposo, reiniciarTemporizador]);

  useEffect(() => {
    const probarAhora = () => {
      activarReposo();
    };
    window.addEventListener('probar-protector-kiosco', probarAhora);
    return () => window.removeEventListener('probar-protector-kiosco', probarAhora);
  }, [activarReposo]);

  const despertarPantalla = () => {
    setEnReposo(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!enReposo) return null;

  const prodIzquierda =
    productos.find((p) => p.id === cartelIzqId) ||
    productos.find((p) => p.enPromocion) ||
    productos[0];

  const prodDerecha =
    productos.find((p) => p.id === cartelDerId) ||
    productos.find((p) => p.id !== prodIzquierda?.id) ||
    productos[1];

      return (
    <div
      onClick={despertarPantalla}
      role="button"
      tabIndex={0}
      aria-label="Pantalla en reposo. Toca en cualquier lugar para iniciar tu pedido"
      className="fixed inset-0 z-[9999] bg-[#F7F3EA] overflow-hidden select-none cursor-pointer flex items-center justify-center"
    >
      <div className="relative w-full h-full flex items-center justify-center">
        <div className="relative w-full max-w-[177.78vh] aspect-video max-h-screen overflow-hidden shadow-2xl">
          <img
            src="/images/protector-fachada.png"
            alt="Sweet Cream Orompello 563 - Toca para pedir"
            className="w-full h-full object-cover animate-[pulse_18s_ease-in-out_infinite] scale-[1.02]"
          />

          {/* CARTEL BLANCO IZQUIERDO DE LA FACHADA */}
          {prodIzquierda && (
            <div
              style={{
                left: '5.6%',
                top: '34.2%',
                width: '13.8%',
                height: '38.5%',
              }}
              className="absolute flex flex-col items-center justify-between text-center p-1.5 sm:p-2.5 md:p-3 overflow-hidden"
            >
              <span
                style={{ backgroundColor: 'var(--color-primario, #FF4D79)' }}
                className="text-white text-[8px] sm:text-[10px] md:text-xs font-black uppercase tracking-wider px-2 py-0.5 rounded-full shadow-xs"
              >
                {prodIzquierda.enPromocion ? '⭐ Destacado' : 'Favorito'}
              </span>

              <div className="my-auto space-y-0.5 sm:space-y-1">
                <p className="font-black text-[#1B263B] text-[10px] sm:text-sm md:text-base lg:text-lg leading-tight line-clamp-2">
                  {prodIzquierda.nombre}
                </p>
                <p
                  style={{ color: 'var(--color-primario, #FF4D79)' }}
                  className="font-black text-xs sm:text-lg md:text-2xl lg:text-3xl tracking-tight leading-none"
                >
                  ${Number(prodIzquierda.precio).toLocaleString('es-CL')}
                </p>
              </div>

              {prodIzquierda.aceptaJunaeb ? (
                <span className="bg-[#00509D] text-white text-[7px] sm:text-[9px] md:text-[10px] font-extrabold px-2 py-0.5 rounded-full">
                  💳 JUNAEB
                </span>
              ) : (
                <span className="text-[7px] sm:text-[9px] md:text-[10px] font-bold text-gray-600 uppercase">
                  Artesanal
                </span>
              )}
            </div>
          )}

          {/* CARTEL BLANCO DERECHO DE LA FACHADA */}
          {prodDerecha && (
            <div
              style={{
                right: '5.6%',
                top: '34.2%',
                width: '13.8%',
                height: '38.5%',
              }}
              className="absolute flex flex-col items-center justify-between text-center p-1.5 sm:p-2.5 md:p-3 overflow-hidden"
            >
              <span
                style={{ backgroundColor: 'var(--color-acento, #2EC4B6)' }}
                className="text-[#1B263B] text-[8px] sm:text-[10px] md:text-xs font-black uppercase tracking-wider px-2 py-0.5 rounded-full shadow-xs"
              >
                🍦 Especialidad
              </span>

              <div className="my-auto space-y-0.5 sm:space-y-1">
                <p className="font-black text-[#1B263B] text-[10px] sm:text-sm md:text-base lg:text-lg leading-tight line-clamp-2">
                  {prodDerecha.nombre}
                </p>
                <p
                  style={{ color: 'var(--color-primario, #FF4D79)' }}
                  className="font-black text-xs sm:text-lg md:text-2xl lg:text-3xl tracking-tight leading-none"
                >
                  ${Number(prodDerecha.precio).toLocaleString('es-CL')}
                </p>
              </div>

              {sabores[0] ? (
                <span className="text-[7px] sm:text-[9px] md:text-[10px] font-extrabold text-[#1B263B] bg-black/5 px-2 py-0.5 rounded-full line-clamp-1">
                  Hoy: {sabores[0].nombre}
                </span>
              ) : (
                <span className="text-[7px] sm:text-[9px] md:text-[10px] font-bold text-gray-600 uppercase">
                  100% Fruta
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* BOTÓN FLOTANTE GIGANTE DE LLAMADO A LA ACCIÓN */}
      <div className="fixed bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 z-20 w-[92%] max-w-xl pointer-events-none">
        <div
          style={{ backgroundColor: 'var(--color-primario, #FF4D79)' }}
          className="text-white px-6 py-4 sm:py-5 rounded-full shadow-[0_14px_40px_rgba(0,0,0,0.45)] border-4 border-white flex items-center justify-center gap-3 animate-bounce"
        >
          <span className="text-2xl sm:text-3xl">👆</span>
          <div className="text-left sm:text-center">
            <p className="font-black text-base sm:text-xl md:text-2xl tracking-wide uppercase leading-none">
              Toca la pantalla para pedir
            </p>
            <p className="text-xs sm:text-sm font-bold text-white/95 mt-1">
              Arma tu helado aquí • Pagos con Tarjeta, Efectivo y JUNAEB
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

