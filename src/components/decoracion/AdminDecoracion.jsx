/**
 * @fileoverview Selector de paletas temáticas, decoración festiva y control del protector de pantalla táctil (5 min).
 * @module components/decoracion/AdminDecoracion
 */

'use client';

import { useState, useEffect } from 'react';

const OPCIONES_PALETA = [
  { id: 'frambuesa', color: '#FF4D79', nombre: 'Rosa Frambuesa' },
  { id: 'pistacho', color: '#1A8A7E', nombre: 'Pistacho & Menta' },
  { id: 'mango', color: '#F77F00', nombre: 'Mango Tropical' },
  { id: 'chocolate', color: '#5C3A21', nombre: 'Chocolate & Vainilla' },
  { id: 'arandano', color: '#5A189A', nombre: 'Arándano & Crema' },
  { id: 'egipcio', color: '#1034A6', nombre: 'Azul Egipcio' },
  { id: 'retrofuturismo', color: '#00B4D8', nombre: 'Retrofuturismo' },
  { id: 'sameDream', color: '#5C4963', nombre: 'Same Dream' },
];

const OPCIONES_DECORACION = [
  { id: 'normal', icono: '🍦', nombre: 'Normal (Sin decoración)' },
  { id: 'fiestasPatrias', icono: '🇨🇱', nombre: 'Fiestas Patrias' },
  { id: 'halloween', icono: '🎃', nombre: 'Halloween' },
  { id: 'navidad', icono: '🎄', nombre: 'Navidad' },
  { id: 'finDeAno', icono: '🎆', nombre: 'Año Nuevo' },
  { id: 'enamorados', icono: '💘', nombre: 'Enamorados' },
  { id: 'aniversario', icono: '🎂', nombre: 'Aniversario' },
  { id: 'diaFamilia', icono: '🎈', nombre: 'Día del Niño / Familia' },
];

export default function AdminDecoracion({ clave }) {
  const [temaActivo, setTemaActivo] = useState('');
  const [paletaActiva, setPaletaActiva] = useState('');
  const [kioscoActivo, setKioscoActivo] = useState(false);
  const [cartelIzqId, setCartelIzqId] = useState('');
  const [cartelDerId, setCartelDerId] = useState('');
  const [productos, setProductos] = useState([]);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    Promise.all([fetch('/api/decoracion'), fetch('/api/productos')])
      .then(async ([resDeco, resProds]) => {
        const dataDeco = await resDeco.json();
        const dataProds = await resProds.json();

        setTemaActivo(dataDeco.tema || 'normal');
        setPaletaActiva(dataDeco.paleta || 'frambuesa');
        setKioscoActivo(Boolean(dataDeco.kioscoActivo));
        setCartelIzqId(dataDeco.cartelIzqId || '');
        setCartelDerId(dataDeco.cartelDerId || '');
        if (dataProds.productos) setProductos(dataProds.productos);
      })
      .catch(() => {});
  }, []);

  const guardarAjuste = async (payload) => {
    setAviso('');
    try {
      const res = await fetch('/api/decoracion', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave, ...payload }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAviso(data.error || 'Ingresa tu clave de administrador arriba primero.');
      } else {
        if (payload.tema) setTemaActivo(payload.tema);
        if (payload.paleta) setPaletaActiva(payload.paleta);
        if (typeof payload.kioscoActivo === 'boolean') setKioscoActivo(payload.kioscoActivo);
        if (typeof payload.cartelIzqId === 'string') setCartelIzqId(payload.cartelIzqId);
        if (typeof payload.cartelDerId === 'string') setCartelDerId(payload.cartelDerId);
        setAviso('¡Configuración guardada y aplicada en vivo!');
      }
    } catch {
      setAviso('Error de conexión.');
    }
  };

  return (
    <section className="space-y-6 min-h-[420px]">
      {aviso && (
        <p className="text-xs font-bold text-[#1034A6] bg-[#EBF0FA] p-3 rounded-xl border border-[#1034A6]/25">
          {aviso}
        </p>
      )}

      <div className="bg-white p-6 rounded-3xl shadow-md border-2 border-[#1034A6]/30 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1034A6]">
              Autoatención en Local
            </span>
            <h2 className="text-xl font-bold text-[#1B263B]">
              Protector de Pantalla Táctil (5 min)
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Tras 5 minutos sin uso, muestra la fachada ilustrada con precios actualizados y
              reinicia el carrito automáticamente.
            </p>
          </div>

          <button
            type="button"
            onClick={() => guardarAjuste({ kioscoActivo: !kioscoActivo })}
            className={`px-5 py-2.5 rounded-2xl text-xs font-extrabold transition cursor-pointer shrink-0 ${
              kioscoActivo
                ? 'bg-[#1034A6] text-white shadow-md'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {kioscoActivo ? '🟢 Activado en Tienda' : '⚪ Desactivado'}
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-gray-100">
          <div>
            <label className="block text-xs font-bold text-[#1B263B] mb-1.5">
              Producto en Cartel Izquierdo de la Fachada
            </label>
            <select
              value={cartelIzqId}
              onChange={(e) => guardarAjuste({ cartelIzqId: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D0DCEF] text-xs font-semibold bg-white"
            >
              <option value="">-- Automático (Producto Destacado) --</option>
              {productos.map((p) => (
                <option key={p.id} value={p.id}>
                  🍦 {p.nombre} (${Number(p.precio).toLocaleString('es-CL')})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1B263B] mb-1.5">
              Producto en Cartel Derecho de la Fachada
            </label>
            <select
              value={cartelDerId}
              onChange={(e) => guardarAjuste({ cartelDerId: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#D0DCEF] text-xs font-semibold bg-white"
            >
              <option value="">-- Automático (Segundo Producto) --</option>
              {productos.map((p) => (
                <option key={p.id} value={p.id}>
                  🍨 {p.nombre} (${Number(p.precio).toLocaleString('es-CL')})
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="text-[11px] text-gray-500">
          💡 <strong>Nota:</strong> Los precios que se muestran en la pantalla en reposo se toman
          directamente de la pestaña <strong>&ldquo;🍨 Carta y Toppings&rdquo;</strong>.
        </p>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-md border border-[#D0DCEF] space-y-4">
        <div className="text-center md:text-left">
          <h2 className="text-xl font-bold text-[#1B263B]">Paleta de Colores y Temáticas</h2>
          <p className="text-xs text-gray-500">
            Cambia los colores de la web y ambienta automáticamente a Dulce y la heladería.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {OPCIONES_PALETA.map((p) => {
            const activa = paletaActiva === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => guardarAjuste({ paleta: p.id })}
                className={`p-3 rounded-2xl border-2 text-center transition-colors cursor-pointer flex flex-col items-center gap-2 ${
                  activa
                    ? 'border-[#1034A6] bg-[#EBF0FA] shadow-xs'
                    : 'border-gray-100 hover:border-[#1034A6]/40'
                }`}
              >
                <span
                  style={{ backgroundColor: p.color }}
                  className="w-8 h-8 rounded-full shadow-xs border-2 border-white"
                />
                <span className="text-xs font-bold text-[#1B263B]">{p.nombre}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-md border border-[#D0DCEF] space-y-4">
        <div className="text-center md:text-left">
          <h2 className="text-xl font-bold text-[#1B263B]">Decoración Festiva de los Costados</h2>
          <p className="text-xs text-gray-500">
            Ambienta los bordes de la tienda en fechas especiales.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {OPCIONES_DECORACION.map((op) => {
            const seleccionado = temaActivo === op.id;
            return (
              <button
                key={op.id}
                type="button"
                onClick={() => guardarAjuste({ tema: op.id })}
                className={`p-3 rounded-2xl border-2 text-center transition-colors cursor-pointer flex flex-col items-center gap-1 ${
                  seleccionado
                    ? 'border-[#1034A6] bg-[#EBF0FA] shadow-xs'
                    : 'border-gray-100 hover:border-[#1034A6]/40'
                }`}
              >
                <span className="text-2xl">{op.icono}</span>
                <span className="text-xs font-bold text-[#1B263B]">{op.nombre}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
