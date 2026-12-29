/**
 * @fileoverview Módulo administrador en Azul Egipcio para habilitar/deshabilitar métodos de pago.
 * @module components/pagos/AdminPagos
 */

'use client';

import { useState, useEffect } from 'react';

export default function AdminPagos({ clave }) {
  const [metodos, setMetodos] = useState([]);
  const [aviso, setAviso] = useState('');

  const cargarMetodos = async () => {
    try {
      const res = await fetch('/api/pagos');
      const data = await res.json();
      if (data.metodos) setMetodos(data.metodos);
    } catch {}
  };

  useEffect(() => {
    cargarMetodos();
  }, []);

  const cambiarEstado = async (metodo, nuevoActivo, nuevasInstrucciones) => {
    setAviso('');
    try {
      const res = await fetch('/api/pagos', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clave,
          id: metodo.id,
          activo: nuevoActivo,
          instrucciones: nuevasInstrucciones ?? metodo.instrucciones,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAviso(data.error || 'Ingresa tu clave arriba primero.');
      } else {
        setAviso('¡Configuración de pago actualizada!');
        cargarMetodos();
      }
    } catch {
      setAviso('Error de conexión.');
    }
  };

  return (
    <section className="space-y-6">
      <div className="bg-white p-6 rounded-3xl shadow-md border border-[#D0DCEF] space-y-4">
        <div className="text-center md:text-left">
          <h2 className="text-xl font-bold text-[#1B263B]">Métodos de Pago Habilitados</h2>
          <p className="text-xs text-gray-500">
            Activa o desactiva los medios de pago que verán los clientes en la tienda.
          </p>
        </div>

        {aviso && (
          <p className="text-xs font-bold text-[#1034A6] bg-[#EBF0FA] p-2.5 rounded-xl">
            {aviso}
          </p>
        )}

        <ul className="divide-y divide-gray-100">
          {metodos.map((m) => (
            <li key={m.id} className="py-4 space-y-2">
              <div className="flex items-center justify-between gap-4">
                <span className="font-bold text-sm text-[#1B263B]">{m.nombre}</span>
                <button
                  type="button"
                  onClick={() => cambiarEstado(m, !m.activo)}
                  className={`px-4 py-1.5 rounded-full text-xs font-extrabold transition cursor-pointer ${
                    m.activo
                      ? 'bg-[#1034A6] text-white'
                      : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                  }`}
                >
                  {m.activo ? '✓ Habilitado' : '✕ Deshabilitado'}
                </button>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  defaultValue={m.instrucciones}
                  onBlur={(e) => {
                    if (e.target.value !== m.instrucciones) {
                      cambiarEstado(m, m.activo, e.target.value);
                    }
                  }}
                  placeholder="Instrucciones o datos bancarios para el cliente..."
                  className="w-full px-3 py-1.5 text-xs rounded-xl border border-gray-200 text-gray-600"
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
