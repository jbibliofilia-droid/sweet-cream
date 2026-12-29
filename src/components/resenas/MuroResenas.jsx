/**
 * @fileoverview Muro de reseñas verificadas con margen superior para navegación suave.
 * @module components/resenas/MuroResenas
 */

'use client';

import { useState, useEffect } from 'react';

export default function MuroResenas() {
  const [resenas, setResenas] = useState([]);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [nombre, setNombre] = useState('');
  const [calificacion, setCalificacion] = useState(5);
  const [comentario, setComentario] = useState('');
  const [aviso, setAviso] = useState({ tipo: '', texto: '' });
  const [enviando, setEnviando] = useState(false);

  const cargarResenas = async () => {
    try {
      const res = await fetch('/api/resenas');
      const data = await res.json();
      if (data.resenas) setResenas(data.resenas);
    } catch {}
  };

  useEffect(() => {
    cargarResenas();
  }, []);

  const enviarResena = async (e) => {
    e.preventDefault();
    setEnviando(true);
    setAviso({ tipo: '', texto: '' });

    try {
      const res = await fetch('/api/resenas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, calificacion, comentario }),
      });

      const data = await res.json();

      if (!res.ok) {
        setAviso({ tipo: 'error', texto: data.error || 'Error al publicar.' });
      } else {
        setAviso({ tipo: 'exito', texto: '¡Gracias por compartir tu experiencia en Sweet Cream!' });
        setNombre('');
        setComentario('');
        setCalificacion(5);
        setMostrarFormulario(false);
        cargarResenas();
      }
    } catch {
      setAviso({ tipo: 'error', texto: 'Error de conexión.' });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section
      id="resenas"
      aria-label="Reseñas de clientes"
      className="w-full py-12 px-4 max-w-6xl mx-auto scroll-mt-36"
    >
      <div className="flex flex-col md:flex-row md:items-center md:justify-between items-center text-center md:text-left gap-4 mb-8">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-[#2D232E]">
            Lo que dicen nuestros clientes
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Opiniones verificadas de visitantes en Concepción
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMostrarFormulario(!mostrarFormulario)}
          style={{ backgroundColor: 'var(--color-primario)' }}
          className="hover:opacity-90 text-white font-bold text-xs md:text-sm px-5 py-3 rounded-2xl shadow-sm transition cursor-pointer"
        >
          {mostrarFormulario ? '✕ Cerrar Formulario' : '+ Deja tu Comentario'}
        </button>
      </div>

      {aviso.texto && (
        <p
          className={`mb-6 text-sm font-bold p-3.5 rounded-2xl ${
            aviso.tipo === 'error' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-700'
          }`}
        >
          {aviso.texto}
        </p>
      )}

      {mostrarFormulario && (
        <form
          onSubmit={enviarResena}
          style={{ borderColor: 'var(--color-primario-suave)' }}
          className="bg-white p-6 rounded-3xl shadow-md border-2 mb-8 space-y-4 max-w-xl"
        >
          <h3 className="font-extrabold text-lg text-[#2D232E]">Cuéntanos qué tal estuvo tu helado</h3>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">Tu nombre</label>
              <input
                type="text"
                required
                maxLength={40}
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej: Camila"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Calificación</label>
              <select
                value={calificacion}
                onChange={(e) => setCalificacion(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
              >
                <option value={5}>⭐⭐⭐⭐⭐ (5/5 Excelente)</option>
                <option value={4}>⭐⭐⭐⭐ (4/5 Muy bueno)</option>
                <option value={3}>⭐⭐⭐ (3/5 Bueno)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">Tu comentario</label>
            <textarea
              required
              rows={3}
              maxLength={240}
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
              placeholder="Ej: Me encantó el canastillo gigante y que acepten JUNAEB."
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={enviando}
            style={{ backgroundColor: 'var(--color-primario)' }}
            className="w-full hover:opacity-90 text-white font-bold py-3 rounded-xl transition cursor-pointer"
          >
            {enviando ? 'Publicando...' : 'Publicar Reseña'}
          </button>
        </form>
      )}

      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-5">
        {resenas.map((r) => (
          <article
            key={r.id}
            style={{ borderColor: 'var(--color-primario-suave)' }}
            className="bg-white p-5 rounded-3xl shadow-sm border-2 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-2">
              <div className="text-sm text-[#FFB800] tracking-wider">
                {'★'.repeat(r.calificacion || 5)}
              </div>
              <p className="text-xs md:text-sm text-gray-700 italic leading-relaxed">
                &ldquo;{r.comentario}&rdquo;
              </p>
            </div>

            <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
              <strong className="text-[#2D232E]">{r.nombre}</strong>
              <span className="text-gray-400">{r.fecha}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
