/**
 * @fileoverview Módulo administrador en Azul Egipcio para gestionar fotos del carrusel.
 * @module components/galeria/AdminGaleria
 */

'use client';

import { useState, useEffect } from 'react';

export default function AdminGaleria({ clave }) {
  const [fotos, setFotos] = useState([]);
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [archivo, setArchivo] = useState(null);
  const [aviso, setAviso] = useState({ tipo: '', texto: '' });
  const [subiendo, setSubiendo] = useState(false);

  const cargarFotos = async () => {
    try {
      const res = await fetch('/api/galeria');
      const data = await res.json();
      if (data.fotos) setFotos(data.fotos);
    } catch {}
  };

  useEffect(() => {
    cargarFotos();
  }, []);

  const subirFotoCarrusel = async (e) => {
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
        setAviso({ tipo: 'error', texto: dataUpload.error || 'Error subiendo la foto.' });
        setSubiendo(false);
        return;
      }

      const resGaleria = await fetch('/api/galeria', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clave,
          titulo,
          descripcion,
          imagenUrl: dataUpload.url,
        }),
      });

      const dataGaleria = await resGaleria.json();

      if (!resGaleria.ok) {
        setAviso({ tipo: 'error', texto: dataGaleria.error || 'Error al guardar en galería.' });
      } else {
        setAviso({ tipo: 'exito', texto: '¡Fotografía agregada al carrusel de clientes!' });
        setTitulo('');
        setDescripcion('');
        setArchivo(null);
        cargarFotos();
      }
    } catch {
      setAviso({ tipo: 'error', texto: 'Error de conexión.' });
    } finally {
      setSubiendo(false);
    }
  };

  const eliminarFoto = async (id) => {
    try {
      const res = await fetch('/api/galeria', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave, id }),
      });
      if (res.ok) cargarFotos();
      else setAviso({ tipo: 'error', texto: 'Ingresa tu clave arriba primero.' });
    } catch {}
  };

  return (
    <section className="mt-10 pt-8 border-t-2 border-dashed border-[#D0DCEF] space-y-6">
      <form
        onSubmit={subirFotoCarrusel}
        className="bg-white p-6 rounded-3xl shadow-md border border-[#D0DCEF] space-y-4"
      >
        <h2 className="text-xl font-bold text-[#1B263B] text-center md:text-left">
          Subir Foto de Clientes Felices
        </h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold mb-1">Título corto</label>
            <input
              type="text"
              required
              maxLength={60}
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ej: Tardes dulces en familia"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
            />
          </div>

                    <div>
            <label className="block text-xs font-bold mb-1">Fotografía (JPG/PNG)</label>
            <div className="flex items-center gap-3">
              <label className="bg-[#EBF0FA] hover:bg-[#DCE5F7] text-[#1034A6] text-xs font-bold py-2 px-4 rounded-xl transition cursor-pointer shrink-0">
                📁 Seleccionar archivo
                <input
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

          <label className="block text-xs font-bold mb-1">Frase descriptiva</label>
          <input
            type="text"
            required
            maxLength={140}
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Ej: Disfrutando canastillos gigantes en Orompello 563."
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
          />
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
          {subiendo ? 'Subiendo foto...' : '+ Publicar en Carrusel de Clientes'}
        </button>
      </form>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-[#D0DCEF]">
        <h3 className="text-lg font-bold text-[#1B263B] mb-4 text-center md:text-left">
          Fotos en el Carrusel
        </h3>
        
        <ul className="divide-y divide-gray-100">
          {fotos.map((f) => (
            <li key={f.id} className="py-3 flex justify-between items-center gap-4">
              <div className="flex items-center gap-3">
                <img src={f.url} alt={f.titulo} className="w-14 h-12 rounded-xl object-cover" />
                <div>
                  <p className="font-bold text-sm text-[#1B263B]">{f.titulo}</p>
                  <span className="text-xs text-gray-500">{f.descripcion}</span>
                </div>
              </div>
              {!String(f.id).startsWith('gal-') && (
                <button
                  type="button"
                  onClick={() => eliminarFoto(f.id)}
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
