/**
 * @fileoverview Protector de pantalla interactivo (5 min) exclusivo para tótems (?kiosco=1), con estilo tinta monocromático y transiciones suaves.
 * @module components/decoracion/ProtectorPantallaKiosco
 */

'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

const TIEMPO_INACTIVIDAD_MS = 5 * 60 * 1000; // 5 minutos exactos
const INTERVALO_CARRUSEL_MS = 10 * 1000; // 10 segundos por diapositiva

export default function ProtectorPantallaKiosco({
  activoInicial = false,
  productosIniciales = [],
  saboresIniciales = [],
  cartelIzqIdInicial = '',
  cartelDerIdInicial = '',
}) {
  const [modoKioscoActivo, setModoKioscoActivo] = useState(activoInicial);
  const [esTerminalLocal, setEsTerminalLocal] = useState(false);
  const [enReposo, setEnReposo] = useState(false);
  const [saliendo, setSaliendo] = useState(false);
  const [productos, setProductos] = useState(productosIniciales);
  const [sabores, setSabores] = useState(saboresIniciales);
  const [cartelIzqId, setCartelIzqId] = useState(cartelIzqIdInicial);
  const [cartelDerId, setCartelDerId] = useState(cartelDerIdInicial);
  const [imagenesCustom, setImagenesCustom] = useState([]);
  const [incluirFachadaBase, setIncluirFachadaBase] = useState(true);
  const [indiceSlide, setIndiceSlide] = useState(0);

  const temporizadorRef = useRef(null);

  // Detecta si este dispositivo fue registrado como pantalla del local (?kiosco=1)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const flagUrl = params.get('kiosco');
      if (flagUrl === '1') {
        localStorage.setItem('sweetcream_terminal_kiosco', '1');
      } else if (flagUrl === '0') {
        localStorage.removeItem('sweetcream_terminal_kiosco');
      }
      const guardado = localStorage.getItem('sweetcream_terminal_kiosco') === '1';
      setEsTerminalLocal(guardado);
    } catch {}
  }, []);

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
      if (Array.isArray(dataDeco.imagenesKiosco)) setImagenesCustom(dataDeco.imagenesKiosco);
      if (typeof dataDeco.incluirFachadaBase === 'boolean') {
        setIncluirFachadaBase(dataDeco.incluirFachadaBase);
      }
      if (dataProds.productos) setProductos(dataProds.productos);
      if (dataSabores.sabores) setSabores(dataSabores.sabores);
    } catch {}
  }, []);

  useEffect(() => {
    sincronizarDatos();
  }, [sincronizarDatos]);

  const activarReposo = useCallback(() => {
    setSaliendo(false);
    setIndiceSlide(0);
    setEnReposo(true);
    sincronizarDatos();
    window.dispatchEvent(new CustomEvent('reiniciar-tienda-kiosco'));
  }, [sincronizarDatos]);

  // Solo corre el temporizador de 5 min si está activado en admin, es tótem (?kiosco=1) y no es celular (<768px)
  const puedeActivarAutomatico = modoKioscoActivo && esTerminalLocal;

  const reiniciarTemporizador = useCallback(() => {
    if (temporizadorRef.current) clearTimeout(temporizadorRef.current);
    if (!puedeActivarAutomatico || enReposo) return;
    if (typeof window !== 'undefined' && window.innerWidth < 768) return;

    temporizadorRef.current = setTimeout(() => {
      activarReposo();
    }, TIEMPO_INACTIVIDAD_MS);
  }, [puedeActivarAutomatico, enReposo, activarReposo]);

  useEffect(() => {
    if (!puedeActivarAutomatico) {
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
  }, [puedeActivarAutomatico, enReposo, reiniciarTemporizador]);

  // Botón Vista Previa del Admin (funciona en cualquier dispositivo)
  useEffect(() => {
    const probarAhora = () => activarReposo();
    window.addEventListener('probar-protector-kiosco', probarAhora);
    return () => window.removeEventListener('probar-protector-kiosco', probarAhora);
  }, [activarReposo]);

  const slides = [];
  if (incluirFachadaBase || imagenesCustom.length === 0) {
    slides.push({ id: 'fachada-base', tipo: 'fachada' });
  }
  imagenesCustom.forEach((url, i) => {
    slides.push({ id: `custom-${i}`, tipo: 'custom', url });
  });

  useEffect(() => {
    if (!enReposo || slides.length <= 1) return;
    const intervalo = setInterval(() => {
      setIndiceSlide((prev) => (prev + 1) % slides.length);
    }, INTERVALO_CARRUSEL_MS);
    return () => clearInterval(intervalo);
  }, [enReposo, slides.length]);

    const despertarPantalla = (e) => {
    if (e) e.stopPropagation();
    if (saliendo) return;
    setSaliendo(true);
    setTimeout(() => {
      setEnReposo(false);
      setSaliendo(false);
    }, 450);
  };

  if (!enReposo) return null;

  const indiceActivo = indiceSlide % slides.length;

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
      className={`fixed inset-0 z-[999999] bg-[#F4EFE4] overflow-hidden select-none cursor-pointer flex items-center justify-center transition-all duration-500 ease-out ${
        saliendo ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
      }`}
    >
      {/* CAPAS DEL CARRUSEL CON FUNDIDO CRUZADO SUAVE (CROSSFADE 1.2s) */}
      {slides.map((slide, idx) => {
        const esActiva = idx === indiceActivo;
        return (
          <div
            key={slide.id}
            className={`absolute inset-0 flex items-center justify-center transition-opacity duration-1000 ease-in-out ${
              esActiva ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            {slide.tipo === 'custom' ? (
              <div className="relative w-full h-full flex items-center justify-center bg-[#1E1B18]">
                <img
                  src={slide.url}
                  alt="Promoción Sweet Cream"
                  className={`w-full h-full object-contain sm:object-cover transition-transform duration-[10000ms] ease-linear ${
                    esActiva ? 'scale-105' : 'scale-100'
                  }`}
                />
              </div>
            ) : (
              <div className="relative w-full h-full flex items-center justify-center">
                <div className="relative w-full max-w-[177.78vh] aspect-video max-h-screen overflow-hidden shadow-2xl">
                  <img
                    src="/images/protector-fachada.png"
                    alt="Sweet Cream Orompello 563 - Toca para pedir"
                    className={`w-full h-full object-cover transition-transform duration-[10000ms] ease-linear ${
                      esActiva ? 'scale-[1.03]' : 'scale-100'
                    }`}
                  />

                  {/* ==============================================================
                      CARTEL IZQUIERDO MONOCROMÁTICO (DENTRO DEL MARCO BLANCO)
                     ============================================================== */}
                  {prodIzquierda && (
                    <div
                      style={{
                        left: '6.3%',
                        top: '33.5%',
                        width: '12.4%',
                        height: '33.5%',
                      }}
                      className="absolute flex flex-col items-center justify-between text-center px-1.5 py-2 sm:px-2 sm:py-2.5 overflow-hidden text-[#231F20]"
                    >
                      <span className="border border-[#231F20] bg-[#231F20] text-[#F7F3EA] text-[7px] sm:text-[9px] md:text-[11px] font-black uppercase tracking-widest px-2 py-0.5 rounded-sm">
                        {prodIzquierda.enPromocion ? '★ Destacado' : 'Favorito'}
                      </span>

                      <div className="my-auto space-y-0.5 sm:space-y-1 w-full">
                        <p className="font-black text-[#231F20] text-[9px] sm:text-xs md:text-sm lg:text-base uppercase tracking-tight leading-tight line-clamp-2">
                          {prodIzquierda.nombre}
                        </p>
                        <div className="w-8 h-[1.5px] bg-[#231F20]/40 mx-auto" />
                        <p className="font-black text-[#231F20] text-xs sm:text-base md:text-xl lg:text-2xl tracking-tight leading-none">
                          ${Number(prodIzquierda.precio).toLocaleString('es-CL')}
                        </p>
                      </div>

                      <span className="border border-[#231F20]/70 text-[#231F20] text-[6.5px] sm:text-[8.5px] md:text-[9.5px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-sm">
                        {prodIzquierda.aceptaJunaeb ? 'Acepta JUNAEB' : 'Artesanal'}
                      </span>
                    </div>
                  )}

                  {/* ==============================================================
                      CARTEL DERECHO MONOCROMÁTICO (DENTRO DEL MARCO BLANCO)
                     ============================================================== */}
                  {prodDerecha && (
                    <div
                      style={{
                        right: '6.3%',
                        top: '33.5%',
                        width: '12.4%',
                        height: '33.5%',
                      }}
                      className="absolute flex flex-col items-center justify-between text-center px-1.5 py-2 sm:px-2 sm:py-2.5 overflow-hidden text-[#231F20]"
                    >
                      <span className="border border-[#231F20] bg-[#231F20] text-[#F7F3EA] text-[7px] sm:text-[9px] md:text-[11px] font-black uppercase tracking-widest px-2 py-0.5 rounded-sm">
                        Especialidad
                      </span>

                      <div className="my-auto space-y-0.5 sm:space-y-1 w-full">
                        <p className="font-black text-[#231F20] text-[9px] sm:text-xs md:text-sm lg:text-base uppercase tracking-tight leading-tight line-clamp-2">
                          {prodDerecha.nombre}
                        </p>
                        <div className="w-8 h-[1.5px] bg-[#231F20]/40 mx-auto" />
                        <p className="font-black text-[#231F20] text-xs sm:text-base md:text-xl lg:text-2xl tracking-tight leading-none">
                          ${Number(prodDerecha.precio).toLocaleString('es-CL')}
                        </p>
                      </div>

                      <span className="border border-[#231F20]/70 text-[#231F20] text-[6.5px] sm:text-[8.5px] md:text-[9.5px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-sm line-clamp-1">
                        {sabores[0] ? `Hoy: ${sabores[0].nombre}` : '100% Fruta'}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* INDICADORES MONOCROMÁTICOS DE DIAPOSITIVA */}
      {slides.length > 1 && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 bg-[#231F20]/80 backdrop-blur-xs px-3.5 py-1.5 rounded-full border border-[#F7F3EA]/40 pointer-events-none">
          {slides.map((_, idx) => (
            <span
              key={idx}
              className={`h-2 rounded-full transition-all duration-500 ${
                idx === indiceActivo ? 'w-6 bg-[#F7F3EA]' : 'w-2 bg-[#F7F3EA]/40'
              }`}
            />
          ))}
        </div>
      )}

      {/* BOTÓN FLOTANTE MONOCROMÁTICO EN TINTA OSCURA Y CREMA */}
      <div className="fixed bottom-5 sm:bottom-7 left-1/2 -translate-x-1/2 z-30 w-[92%] max-w-xl pointer-events-none">
        <div
          className={`bg-[#231F20] text-[#F7F3EA] px-6 py-4 sm:py-4.5 rounded-full shadow-[0_14px_40px_rgba(35,31,32,0.5)] border-[3px] border-[#F7F3EA] ring-2 ring-[#231F20] flex items-center justify-center gap-3.5 transition-transform duration-300 ${
            saliendo ? 'scale-95' : 'animate-pulse'
          }`}
        >
          <span className="text-2xl sm:text-3xl grayscale contrast-200 brightness-125">👆</span>
          <div className="text-left sm:text-center">
            <p className="font-black text-base sm:text-xl md:text-2xl tracking-wider uppercase leading-none">
              Toca la pantalla para pedir
            </p>
            <p className="text-[11px] sm:text-xs font-bold text-[#F7F3EA]/85 mt-1 tracking-wide">
              Arma tu helado aquí • Tarjeta, Efectivo y JUNAEB
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

