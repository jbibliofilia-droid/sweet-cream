/**
 * @fileoverview Módulo administrador en Azul Egipcio para toppings, salsas y bases.
 * @module components/catalogo/AdminIngredientes
 */

'use client';

import { useState, useEffect } from 'react';

export default function AdminIngredientes({ clave }) {
  const [extras, setExtras] = useState([]);
  const [incluidos, setIncluidos] = useState([]);
  const [bases, setBases] = useState([]);
  const [nombre, setNombre] = useState('');
  const [tipo, setTipo] = useState('extra');
  const [precio, setPrecio] = useState('500');
  const [aviso, setAviso] = useState({ tipo: '', texto: '' });
  const [guardando, setGuardando] = useState(false);

  const cargarIngredientes = async () => {
    try {
      const res = await fetch('/api/ingredientes');
      const data = await res.json();
      if (data.extras) setExtras(data.extras);
      if (data.incluidos) setIncluidos(data.incluidos);
      if (data.bases) setBases(data.bases);
    } catch {}
  };

  useEffect(() => {
    cargarIngredientes();
  }, []);

  const agregarIngrediente = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setAviso({ tipo: '', texto: '' });

    try {
      const res = await fetch('/api/ingredientes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clave,
          nombre,
          tipo,
          precio: tipo === 'incluido' ? 0 : Number(precio),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setAviso({ tipo: 'error', texto: data.error || 'Ingresa tu contraseña arriba primero.' });
      } else {
        setAviso({ tipo: 'exito', texto: '¡Ingrediente guardado!' });
        setNombre('');
        cargarIngredientes();
      }
    } catch {
      setAviso({ tipo: 'error', texto: 'Error de conexión.' });
    } finally {
      setGuardando(false);
    }
  };

  const eliminarIngrediente = async (id) => {
    try {
      const res = await fetch('/api/ingredientes', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave, id }),
      });
      if (res.ok) {
        cargarIngredientes();
      } else {
        setAviso({ tipo: 'error', texto: 'Ingresa tu clave arriba primero.' });
      }
    } catch {}
  };

  return (
    <section className="mt-10 pt-8 border-t-2 border-dashed border-[#D0DCEF] space-y-6">
      <form
        onSubmit={agregarIngrediente}
        className="bg-white p-6 rounded-3xl shadow-md border border-[#D0DCEF] space-y-4"
      >
        <h2 className="text-xl font-bold text-[#1B263B] text-center md:text-left">
          Personalización: Toppings, Salsas y Formatos
        </h2>

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold mb-1">Tipo de elemento</label>
            <select
              value={tipo}
              onChange={(e) => setTipo(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
            >
              <option value="extra">Topping / Salsa Extra (Con costo)</option>
              <option value="incluido">Ingrediente incluido (Para quitar)</option>
              <option value="base">Formato base (Armar desde cero)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">Nombre</label>
            <input
              type="text"
              required
              maxLength={60}
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej: Nutella / Cono Bañado"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
            />
          </div>

          {tipo !== 'incluido' && (
            <div>
              <label className="block text-xs font-bold mb-1">Precio CLP ($)</label>
              <input
                type="number"
                required
                min={0}
                value={precio}
                onChange={(e) => setPrecio(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>
          )}
        </div>

        {aviso.texto && (
          <p
            className={`text-sm font-bold p-3 rounded-xl ${
              aviso.tipo === 'error' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-700'
            }`}
          >
            {aviso.texto}
          </p>
        )}

        <button
          type="submit"
          disabled={guardando}
          className="w-full bg-[#1034A6] hover:opacity-90 text-white font-bold py-3 rounded-xl transition cursor-pointer"
        >
          {guardando ? 'Guardando...' : '+ Agregar al Personalizador'}
        </button>
      </form>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-[#D0DCEF] space-y-5">
        <div>
          <h3 className="text-sm font-extrabold uppercase text-[#1034A6] mb-2 text-center md:text-left">
            Toppings y Salsas Extra
          </h3>

          <ul className="divide-y divide-gray-100">
            {extras.map((item) => (
              <li key={item.id} className="py-2 flex justify-between items-center text-sm">
                <span>
                  {item.nombre} <strong>(+${item.precio.toLocaleString('es-CL')})</strong>
                </span>
                <button
                  type="button"
                  onClick={() => eliminarIngrediente(item.id)}
                  className="text-xs font-bold text-[#1034A6] hover:bg-[#EBF0FA] px-2.5 py-1 rounded-lg cursor-pointer"
                >
                  Quitar
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-extrabold uppercase text-[#1034A6] mb-2 text-center md:text-left">
            Ingredientes Incluidos Base
          </h3>
          <ul className="divide-y divide-gray-100">
            {incluidos.map((item) => (
              <li key={item.id} className="py-2 flex justify-between items-center text-sm">
                <span>{item.nombre}</span>
                <button
                  type="button"
                  onClick={() => eliminarIngrediente(item.id)}
                  className="text-xs font-bold text-[#1034A6] hover:bg-[#EBF0FA] px-2.5 py-1 rounded-lg cursor-pointer"
                >
                  Quitar
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-extrabold uppercase text-[#1034A6] mb-2 text-center md:text-left">
            Formatos Armar desde Cero
          </h3>

          <ul className="divide-y divide-gray-100">
            {bases.map((item) => (
              <li key={item.id} className="py-2 flex justify-between items-center text-sm">
                <span>
                  {item.nombre.replace('Armar desde cero: ', '')}{' '}
                  <strong>(${item.precio.toLocaleString('es-CL')})</strong>
                </span>
                <button
                  type="button"
                  onClick={() => eliminarIngrediente(item.id)}
                  className="text-xs font-bold text-[#1034A6] hover:bg-[#EBF0FA] px-2.5 py-1 rounded-lg cursor-pointer"
                >
                  Quitar
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
