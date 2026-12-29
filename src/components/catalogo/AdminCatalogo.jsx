/**
 * @fileoverview Módulo administrador en Azul Egipcio para subir productos y sincronizar con Banners.
 * @module components/catalogo/AdminCatalogo
 */

'use client';

import { useState, useEffect, useRef } from 'react';

export default function AdminCatalogo({ clave }) {
  const [productos, setProductos] = useState([]);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [precio, setPrecio] = useState('');
  const [aceptaJunaeb, setAceptaJunaeb] = useState(true);
  const [enPromocion, setEnPromocion] = useState(false);
  const [archivo, setArchivo] = useState(null);
  const [aviso, setAviso] = useState({ tipo: '', texto: '' });
  const [subiendo, setSubiendo] = useState(false);
  const inputArchivoRef = useRef(null);

  const cargarProductos = async () => {
    try {
      const res = await fetch('/api/productos');
      const data = await res.json();
      if (data.productos) setProductos(data.productos);
    } catch {}
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  const guardarProducto = async (e) => {
    e.preventDefault();
    setSubiendo(true);
    setAviso({ tipo: '', texto: '' });

    try {
      const formData = new FormData();
      formData.append('clave', clave);
      formData.append('archivo', archivo);

      const resUpload = await fetch('/api/upload', { method: 'POST', body: formData });
      const dataUpload = await resUpload.json();

      if (!resUpload.ok) {
        setAviso({ tipo: 'error', texto: dataUpload.error || 'Error subiendo la imagen.' });
        setSubiendo(false);
        return;
      }

      const resProd = await fetch('/api/productos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clave,
          nombre,
          descripcion,
          precio: Number(precio),
          aceptaJunaeb,
          enPromocion,
          imagenUrl: dataUpload.url,
        }),
      });

      const dataProd = await resProd.json();

      if (!resProd.ok) {
        setAviso({ tipo: 'error', texto: dataProd.error || 'Error al guardar producto.' });
      } else {
        setAviso({ tipo: 'exito', texto: '¡Helado publicado en la carta!' });
        setNombre('');
        setDescripcion('');
        setPrecio('');
        setEnPromocion(false);
        setArchivo(null);
        if (inputArchivoRef.current) inputArchivoRef.current.value = '';
        await cargarProductos();
        window.dispatchEvent(new Event('productos-actualizados'));
      }
    } catch {
      setAviso({ tipo: 'error', texto: 'Error de red.' });
    } finally {
      setSubiendo(false);
    }
  };

  const eliminarProducto = async (id) => {
    try {
      const res = await fetch('/api/productos', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave, id }),
      });
      if (res.ok) {
        await cargarProductos();
        window.dispatchEvent(new Event('productos-actualizados'));
      } else {
        setAviso({ tipo: 'error', texto: 'Ingresa tu contraseña arriba primero.' });
      }
    } catch {}
  };

  return (
    <section className="space-y-6">
      <form
        onSubmit={guardarProducto}
        className="bg-white p-6 rounded-3xl shadow-md border border-[#D0DCEF] space-y-4"
      >
        <h2 className="text-xl font-bold text-[#1B263B] text-center md:text-left">
          Agregar Producto y Foto a la Carta
        </h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold mb-1">Nombre del producto</label>
            <input
              type="text"
              required
              maxLength={60}
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej: Canastillo Doble Oreo"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">Precio en CLP ($)</label>
            <input
              type="number"
              required
              min={500}
              value={precio}
              onChange={(e) => setPrecio(e.target.value)}
              placeholder="Ej: 4500"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold mb-1">Descripción</label>
          <input
            type="text"
            required
            maxLength={160}
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Ej: Galleta artesanal crocante con doble helado, salsa y toppings."
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4 items-center">
         <div>
            <label className="block text-xs font-bold mb-1">Fotografía del helado (JPG/PNG)</label>
            <div className="flex items-center gap-3">
              <label className="bg-[#EBF0FA] hover:bg-[#DCE5F7] text-[#1034A6] text-xs font-bold py-2 px-4 rounded-xl transition cursor-pointer shrink-0">
                📁 Seleccionar archivo
                <input
                  ref={inputArchivoRef}
                  type="file"
                  required
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setArchivo(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
              <span className="text-xs text-gray-500 truncate">
                {archivo ? archivo.name : 'Ningún archivo seleccionado'}
              </span>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <label className="flex items-center gap-2 text-sm font-bold cursor-pointer">
              <input
                type="checkbox"
                checked={aceptaJunaeb}
                onChange={(e) => setAceptaJunaeb(e.target.checked)}
                className="w-4 h-4 accent-[#1034A6]"
              />
              Apto para pago con JUNAEB
            </label>

            <label className="flex items-center gap-2 text-sm font-bold text-[#1034A6] cursor-pointer">
              <input
                type="checkbox"
                checked={enPromocion}
                onChange={(e) => setEnPromocion(e.target.checked)}
                className="w-4 h-4 accent-[#1034A6]"
              />
              Destacar en Promoción
            </label>
          </div>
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
          disabled={subiendo}
          className="w-full bg-[#1034A6] hover:opacity-90 text-white font-bold py-3 rounded-xl transition cursor-pointer"
        >
          {subiendo ? 'Subiendo foto y guardando...' : '+ Publicar Producto en Carta'}
        </button>
      </form>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-[#D0DCEF]">
        <h3 className="text-lg font-bold text-[#1B263B] mb-4 text-center md:text-left">
          Productos en la Carta
        </h3>

        <ul className="divide-y divide-gray-100">
          {productos.map((p) => (
            <li key={p.id} className="py-3 flex justify-between items-center gap-4">
              <div className="flex items-center gap-3">
                <img src={p.imagen} alt={p.nombre} className="w-12 h-12 rounded-xl object-cover" />
                <div>
                  <p className="font-bold text-sm text-[#1B263B]">
                    {p.nombre}{' '}
                    {p.enPromocion && (
                      <span className="ml-1 bg-[#1034A6] text-white text-[10px] px-2 py-0.5 rounded-full">
                        PROMO
                      </span>
                    )}
                  </p>
                  <span className="text-xs text-[#1034A6] font-bold">
                    ${p.precio.toLocaleString('es-CL')}
                  </span>
                </div>
              </div>
              {!String(p.id).startsWith('prod-') && (
                <button
                  type="button"
                  onClick={() => eliminarProducto(p.id)}
                  className="text-xs font-bold text-[#1034A6] hover:bg-[#EBF0FA] px-3 py-1.5 rounded-lg cursor-pointer"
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
