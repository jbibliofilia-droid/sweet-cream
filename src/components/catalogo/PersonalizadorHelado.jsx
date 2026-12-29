/**
 * @fileoverview Modal instantáneo para personalizar helados o armarlos desde cero sin saltos ni parpadeo.
 * @module components/catalogo/PersonalizadorHelado
 */

'use client';

import { useState, useEffect } from 'react';

const BASES_RESPALDO = [
  { id: 'base-cono', nombre: 'Armar desde cero: Cono Artesanal', precio: 2500 },
  { id: 'base-vaso', nombre: 'Armar desde cero: Vaso Mediano', precio: 3000 },
  { id: 'base-canastillo', nombre: 'Armar desde cero: Canastillo Crocante', precio: 4200 },
];

export default function PersonalizadorHelado({
  productoBase,
  datosIniciales,
  alCerrar,
  alConfirmar,
}) {
  const esDesdeCero = !productoBase;
  const basesIniciales =
    datosIniciales?.bases && datosIniciales.bases.length > 0
      ? datosIniciales.bases
      : BASES_RESPALDO;

  const [bases, setBases] = useState(basesIniciales);
  const [incluidos, setIncluidos] = useState(datosIniciales?.incluidos || []);
  const [extras, setExtras] = useState(datosIniciales?.extras || []);

  const [baseElegida, setBaseElegida] = useState(basesIniciales[0]);
  const [quitados, setQuitados] = useState([]);
  const [extrasElegidos, setExtrasElegidos] = useState([]);

  useEffect(() => {
    if (datosIniciales?.extras?.length > 0 || datosIniciales?.incluidos?.length > 0) return;

    fetch('/api/ingredientes')
      .then((res) => res.json())
      .then((data) => {
        if (data.bases && data.bases.length > 0) {
          setBases(data.bases);
          setBaseElegida(data.bases[0]);
        }
        if (data.incluidos) setIncluidos(data.incluidos);
        if (data.extras) setExtras(data.extras);
      })
      .catch(() => {});
  }, [datosIniciales]);

  const alternarQuitado = (nombre) => {
    setQuitados((prev) =>
      prev.includes(nombre) ? prev.filter((item) => item !== nombre) : [...prev, nombre]
    );
  };

  const alternarExtra = (extra) => {
    setExtrasElegidos((prev) => {
      const existe = prev.some((item) => item.id === extra.id);
      if (existe) return prev.filter((item) => item.id !== extra.id);
      return [...prev, extra];
    });
  };

  const precioBase = esDesdeCero ? baseElegida?.precio || 2500 : productoBase.precio;
  const precioExtras = extrasElegidos.reduce((acc, item) => acc + item.precio, 0);
  const precioFinal = precioBase + precioExtras;

  const confirmarSeleccion = () => {
    const nombreBase = esDesdeCero
      ? (baseElegida?.nombre || 'Helado desde Cero').replace('Armar desde cero: ', '')
      : productoBase.nombre;

    const detalles = [];
    if (!esDesdeCero && quitados.length > 0) {
      detalles.push(`Sin: ${quitados.join(', ')}`);
    }
    if (extrasElegidos.length > 0) {
      detalles.push(`Extras: ${extrasElegidos.map((e) => e.nombre).join(', ')}`);
    }

    const nombreFinal = detalles.length > 0 ? `${nombreBase} (${detalles.join(' | ')})` : nombreBase;

    alConfirmar({
      id: esDesdeCero ? baseElegida?.id || 'base-cono' : productoBase.id,
      uid: `custom-${Date.now()}`,
      nombre: nombreFinal,
      precio: precioFinal,
      extrasIds: extrasElegidos.map((e) => e.id),
      cantidad: 1,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white rounded-3xl max-w-lg w-full h-[560px] max-h-[88vh] flex flex-col shadow-2xl border-2 border-gray-100 overflow-hidden">
        <div className="p-6 pb-4 border-b border-gray-100 flex justify-between items-start gap-4 shrink-0">
          <div>
            <span
              style={{ color: 'var(--color-primario)' }}
              className="text-xs font-extrabold uppercase tracking-wider"
            >
              Personalización a tu gusto
            </span>
            <h3 className="text-xl font-extrabold text-[#2D232E]">
              {esDesdeCero ? 'Arma tu Helado desde Cero' : productoBase.nombre}
            </h3>
          </div>
          <button
            type="button"
            onClick={alCerrar}
            className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 font-bold text-gray-600 cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {esDesdeCero && (
            <div>
              <p className="text-xs font-extrabold uppercase text-gray-500 mb-2">
                1. Elige el formato base:
              </p>
              <div className="grid grid-cols-2 gap-2">
                {bases.map((b) => {
                  const activa = baseElegida?.id === b.id;
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setBaseElegida(b)}
                      style={activa ? { borderColor: 'var(--color-primario)' } : undefined}
                      className={`p-3 rounded-xl border-2 text-left text-xs font-bold cursor-pointer ${
                        activa ? 'bg-gray-50' : 'border-gray-100'
                      }`}
                    >
                      <p className="text-[#2D232E]">{b.nombre.replace('Armar desde cero: ', '')}</p>
                      <span style={{ color: 'var(--color-primario)' }}>
                        ${b.precio.toLocaleString('es-CL')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {!esDesdeCero && incluidos.length > 0 && (
            <div>
              <p className="text-xs font-extrabold uppercase text-gray-500 mb-2">
                Ingredientes incluidos (desmarca si deseas quitar alguno):
              </p>
              <div className="flex flex-wrap gap-2">
                {incluidos.map((inc) => {
                  const quitado = quitados.includes(inc.nombre);
                  return (
                    <button
                      key={inc.id}
                      type="button"
                      onClick={() => alternarQuitado(inc.nombre)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                        quitado
                          ? 'bg-red-50 border-red-200 text-red-600 line-through'
                          : 'bg-gray-100 border-gray-200 text-[#2D232E]'
                      }`}
                    >
                      {quitado ? `Sin ${inc.nombre}` : `✓ ${inc.nombre}`}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <p className="text-xs font-extrabold uppercase text-gray-500 mb-2">
              Agrega Toppings y Salsas Extra:
            </p>
            <div className="grid grid-cols-2 gap-2">
              {extras.map((ext) => {
                const marcado = extrasElegidos.some((e) => e.id === ext.id);
                return (
                  <button
                    key={ext.id}
                    type="button"
                    onClick={() => alternarExtra(ext)}
                    style={marcado ? { borderColor: 'var(--color-primario)' } : undefined}
                    className={`p-2.5 rounded-xl border-2 text-left text-xs font-bold flex justify-between items-center cursor-pointer ${
                      marcado ? 'bg-gray-50' : 'border-gray-100'
                    }`}
                  >
                    <span className="text-[#2D232E]">{ext.nombre}</span>
                    <span style={{ color: 'var(--color-primario)' }}>
                      +${ext.precio.toLocaleString('es-CL')}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="p-5 border-t border-gray-100 bg-gray-50/70 flex items-center justify-between gap-4 shrink-0">
          <div>
            <span className="block text-[11px] font-bold text-gray-500 uppercase">Total ítem</span>
            <span style={{ color: 'var(--color-primario)' }} className="text-2xl font-extrabold">
              ${precioFinal.toLocaleString('es-CL')}
            </span>
          </div>
          <button
            type="button"
            onClick={confirmarSeleccion}
            style={{ backgroundColor: 'var(--color-primario)' }}
            className="hover:opacity-90 text-white font-bold px-6 py-3.5 rounded-2xl shadow-md transition cursor-pointer text-sm"
          >
            + Agregar al Pedido
          </button>
        </div>
      </div>
    </div>
  );
}
