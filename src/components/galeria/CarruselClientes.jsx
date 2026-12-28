/**
 * @fileoverview Carrusel automático con marco de galleta dorado y precarga inicial (SSR).
 * @module components/galeria/CarruselClientes
 */

'use client';

import { useState, useEffect } from 'react';

export default function CarruselClientes({ fotosIniciales = [] }) {
  const [fotos, setFotos] = useState(fotosIniciales);
  const [actual, setActual] = useState(0);
  const [pausado, setPausado] = useState(false);

  useEffect(() => {
    fetch('/api/galeria')
      .then((res) => res.json())
      .then((data) => {
        if (data.fotos && data.fotos.length > 0) {
          setFotos(data.fotos);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (pausado || fotos.length <= 1) return;

    const intervalo = setInterval(() => {
      setActual((prev) => (prev + 1) % fotos.length);
    }, 4000);

    return () => clearInterval(intervalo);
  }, [pausado, fotos.length]);

  if (fotos.length === 0) return null;

  const fotoActiva = fotos[actual] || fotos[0];

  return (
    <section aria-label="Galería de clientes felices" className="w-full py-12 px-4 max-w-5xl mx-auto">
      <div className="text-center mb-8">
        <span
          style={{
            backgroundColor: 'var(--color-primario-suave)',
            color: 'var(--color-primario)',
          }}
          className="inline-block font-bold px-4 py-1 rounded-full text-sm mb-2"
        >
          Momentos Sweet Cream
        </span>
        <h2 className="text-3xl md:text-4xl font-bold text-[#2D232E]">
          Sonrisas en cada cucharada
        </h2>
      </div>

      <div
        onMouseEnter={() => setPausado(true)}
        onMouseLeave={() => setPausado(false)}
        className="p-2.5 sm:p-3.5 rounded-[2.2rem] bg-[#E8B878] shadow-xl border-4 border-[#C88A3B]"
      >
        <div className="relative overflow-hidden rounded-[1.6rem] border-2 border-dashed border-[#9E6623]/60 bg-[#2D232E] h-[340px] md:h-[440px]">
          <img
            key={fotoActiva.id}
            src={fotoActiva.url}
            alt={fotoActiva.alt}
            className="w-full h-full object-cover object-center transition-opacity duration-500"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent flex flex-col justify-end p-6 md:p-10 text-white">
            <h3 className="text-2xl md:text-3xl font-extrabold">{fotoActiva.titulo}</h3>
            <p className="text-sm md:text-base text-gray-200 mt-1 max-w-xl">
              {fotoActiva.descripcion}
            </p>
          </div>

          {fotos.length > 1 && (
            <div className="absolute bottom-4 right-6 z-20 flex gap-2">
              {fotos.map((foto, index) => (
                <button
                  key={foto.id}
                  type="button"
                  onClick={() => setActual(index)}
                  aria-label={`Ver foto ${index + 1}`}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    index === actual ? 'w-8 bg-[#FFB800]' : 'w-2.5 bg-white/60 hover:bg-white'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
