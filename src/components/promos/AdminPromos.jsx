/**
 * @fileoverview Módulo administrador en Azul Egipcio para publicar anuncios vinculados a productos en vivo.
 * @module components/promos/AdminPromos
 */

'use client';

import { useState, useEffect } from 'react';
import { TEMAS_BANNER } from '@/data/temasBanner';

export default function AdminPromos({ clave }) {
  const [promos, setPromos] = useState([]);
  const [productos, setProductos] = useState([]);
  const [etiqueta, setEtiqueta] = useState('Especial Fin de Semana');
  const [titulo, setTitulo] = useState('');
  const [detalle, setDetalle] = useState('');
  const [colorFondo, setColorFondo] = useState('rosaClasico');
  const [productoId, setProductoId] = useState('');
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });
  const [guardando, setGuardando] = useState(false);

  const cargarDatos = async () => {
    try {
      const [resPromos, resProds] = await Promise.all([
        fetch('/api/promociones'),
        fetch('/api/productos'),
      ]);
      const dataPromos = await resPromos.json();
      const dataProds = await resProds.json();

      if (dataPromos.promociones) setPromos(dataPromos.promociones);
      if (dataProds.productos) {
        setProductos(dataProds.productos);
        setProductoId((prev) =>
          prev && !dataProds.productos.some((p) => p.id === prev) ? '' : prev
        );
      }
    } catch {}
  };

  useEffect(() => {
    cargarDatos();
    window.addEventListener('productos-actualizados', cargarDatos);
    return () => window.removeEventListener('productos-actualizados', cargarDatos);
  }, []);

  const crearPromo = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setMensaje({ tipo: '', texto: '' });

    try {
      const res = await fetch('/api/promociones', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave, etiqueta, titulo, detalle, colorFondo, productoId }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMensaje({ tipo: 'error', texto: data.error || 'Ingresa tu clave arriba primero.' });
      } else {
        setMensaje({ tipo: 'exito', texto: '¡Banner actualizado en la portada!' });
        setTitulo('');
        setDetalle('');
        setProductoId('');
        cargarDatos();
      }
    } catch {
      setMensaje({ tipo: 'error', texto: 'Error de conexión.' });
    } finally {
      setGuardando(false);
    }
  };

  const borrarPromo = async (id) => {
    setMensaje({ tipo: '', texto: '' });
    try {
      const res = await fetch('/api/promociones', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave, id }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMensaje({ tipo: 'error', texto: data.error || 'Clave incorrecta.' });
      } else {
        setMensaje({ tipo: 'exito', texto: 'Anuncio eliminado.' });
        cargarDatos();
      }
    } catch {
      setMensaje({ tipo: 'error', texto: 'Error al eliminar.' });
    }
  };

  return (
    <section className="space-y-6">
      <form
        onSubmit={crearPromo}
        className="bg-white p-6 rounded-3xl shadow-md border border-[#D0DCEF] space-y-4"
      >
        <h2 className="text-xl font-bold text-[#1B263B] text-center md:text-left">
          Cambiar Banner de Anuncios y Descuentos
        </h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold mb-1">Etiqueta superior</label>
            <input
              type="text"
              required
              maxLength={30}
              value={etiqueta}
              onChange={(e) => setEtiqueta(e.target.value)}
              placeholder="Ej: Promo JUNAEB / Verano"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">Temática festiva del banner</label>
            <select
              value={colorFondo}
              onChange={(e) => setColorFondo(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
            >
              {Object.entries(TEMAS_BANNER).map(([claveTema, info]) => (
                <option key={claveTema} value={claveTema}>
                  {info.decoracion} {info.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold mb-1">
            Producto exacto al que llevará el botón &ldquo;Aprovechar Promo&rdquo;
          </label>
          <select
            value={productoId}
            onChange={(e) => setProductoId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
          >
            <option value="">-- Llevar al inicio de la carta general --</option>
            {productos.map((prod) => (
              <option key={prod.id} value={prod.id}>
                🍦 {prod.nombre} (${prod.precio.toLocaleString('es-CL')})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold mb-1">Título principal de la promoción</label>
          <input
            type="text"
            required
            maxLength={90}
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            placeholder="Ej: ¡2x1 en Conos Artesanales hoy hasta las 20:00 hrs!"
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold mb-1">Letra chica / condiciones</label>
          <input
            type="text"
            required
            maxLength={120}
            value={detalle}
            onChange={(e) => setDetalle(e.target.value)}
            placeholder="Ej: Válido en Orompello 563 pagando con todo medio de pago."
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
          />
        </div>

        {mensaje.texto && (
          <p
            className={`text-sm font-bold p-3 rounded-xl ${
              mensaje.tipo === 'error' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-700'
            }`}
          >
            {mensaje.texto}
          </p>
        )}

        <button
          type="submit"
          disabled={guardando}
          className="w-full bg-[#1034A6] hover:opacity-90 text-white font-bold py-3 rounded-xl transition cursor-pointer"
        >
          {guardando ? 'Publicando...' : '+ Publicar Anuncio en Portada'}
        </button>
      </form>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-[#D0DCEF]">
        <h3 className="text-lg font-bold text-[#1B263B] mb-4 text-center md:text-left">
          Anuncios Activos en el Banner
        </h3>

        <ul className="divide-y divide-gray-100">
          {promos.map((p) => (
            <li key={p.id} className="py-3 flex justify-between items-center gap-4">
              <div>
                <span className="text-[11px] font-extrabold uppercase text-[#1034A6]">
                  {p.etiqueta}
                </span>
                <p className="font-bold text-sm text-[#1B263B]">{p.titulo}</p>
              </div>
              {p.id !== 'promo-default' && (
                <button
                  type="button"
                  onClick={() => borrarPromo(p.id)}
                  className="text-xs font-bold text-[#1034A6] hover:bg-[#EBF0FA] px-3 py-1.5 rounded-lg transition cursor-pointer shrink-0"
                >
                  Quitar
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
