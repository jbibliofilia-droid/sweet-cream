/**
 * @fileoverview Selector de paletas temáticas, decoración festiva y gestión completa del protector de pantalla táctil.
 * @module components/decoracion/AdminDecoracion
 */

'use client';

import { useState, useEffect } from 'react';
import ProtectorPantallaKiosco from '@/components/decoracion/ProtectorPantallaKiosco';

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
  const [imagenesKiosco, setImagenesKiosco] = useState([]);
  const [incluirFachadaBase, setIncluirFachadaBase] = useState(true);
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [productos, setProductos] = useState([]);
  const [esteEquipoEsTotem, setEsteEquipoEsTotem] = useState(false);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    try {
      setEsteEquipoEsTotem(localStorage.getItem('sweetcream_terminal_kiosco') === '1');
    } catch {}

    Promise.all([fetch('/api/decoracion'), fetch('/api/productos')])
      .then(async ([resDeco, resProds]) => {
        const dataDeco = await resDeco.json();
        const dataProds = await resProds.json();

        setTemaActivo(dataDeco.tema || 'normal');
        setPaletaActiva(dataDeco.paleta || 'frambuesa');
        setKioscoActivo(Boolean(dataDeco.kioscoActivo));
        setCartelIzqId(dataDeco.cartelIzqId || '');
        setCartelDerId(dataDeco.cartelDerId || '');
        setImagenesKiosco(Array.isArray(dataDeco.imagenesKiosco) ? dataDeco.imagenesKiosco : []);
        setIncluirFachadaBase(dataDeco.incluirFachadaBase !== false);
        if (dataProds.productos) setProductos(dataProds.productos);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!aviso) return;
    const timer = setTimeout(() => setAviso(''), 3000);
    return () => clearTimeout(timer);
  }, [aviso]);

  const guardarAjuste = async (payload) => {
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
        if (Array.isArray(payload.imagenesKiosco)) setImagenesKiosco(payload.imagenesKiosco);
        if (typeof payload.incluirFachadaBase === 'boolean') {
          setIncluirFachadaBase(payload.incluirFachadaBase);
        }
                if (typeof payload.kioscoActivo === 'boolean') {
          setAviso(
            payload.kioscoActivo
              ? 'Protector de pantalla activado en los tótems'
              : 'Protector de pantalla desactivado en los tótems.'
          );
        } else if (typeof payload.incluirFachadaBase === 'boolean') {
          setAviso(
            payload.incluirFachadaBase
              ? 'Fachada ilustrada incluida en el carrusel.'
              : 'Fachada ilustrada quitada del carrusel.'
          );
        } else {
          setAviso('¡Configuración guardada!');
        }
      }
    } catch {
      setAviso('Error de conexión.');
    }
  };

  const alternarRegistroTotem = () => {
    try {
      if (esteEquipoEsTotem) {
        localStorage.removeItem('sweetcream_terminal_kiosco');
        setEsteEquipoEsTotem(false);
        setAviso('Pantalla desviculada como tótem automático.');
      } else {
        localStorage.setItem('sweetcream_terminal_kiosco', '1');
        setEsteEquipoEsTotem(true);
        setAviso('Pantalla desvinculada como tótem automático.');
      }
    } catch {
      setAviso('No se pudo guardar en este navegador.');
    }
  };

  const subirFotoKiosco = async (e) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;

    setSubiendoFoto(true);
    try {
      const formData = new FormData();
      formData.append('clave', clave || '');
      formData.append('archivo', archivo);

      const resUpload = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const dataUpload = await resUpload.json();

      if (!resUpload.ok) {
        setAviso(dataUpload.error || 'No se pudo subir la imagen.');
      } else if (dataUpload.url) {
        const nuevaLista = [...imagenesKiosco, dataUpload.url];
        await guardarAjuste({ imagenesKiosco: nuevaLista });
      }
    } catch {
      setAviso('Error de red al subir la imagen.');
    } finally {
      setSubiendoFoto(false);
      e.target.value = '';
    }
  };

  const eliminarFotoKiosco = async (urlBorrar) => {
    const nuevaLista = imagenesKiosco.filter((u) => u !== urlBorrar);
    await guardarAjuste({ imagenesKiosco: nuevaLista });
  };

  const abrirVistaPrevia = () => {
    window.dispatchEvent(new CustomEvent('probar-protector-kiosco'));
  };

    return (
    <section className="space-y-6 min-h-[420px]">
      {aviso && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-md bg-[#1034A6] text-white text-xs font-extrabold px-4 py-3 rounded-2xl shadow-xl border border-white/20 flex items-center justify-center gap-2 text-center">
          <span>✅</span>
          <span>{aviso}</span>
        </div>
      )}

      <div className="bg-white p-6 rounded-3xl shadow-md border-2 border-[#1034A6]/30 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="text-center md:text-left">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#1034A6]">
              Rotación cada 5 min
            </span>
            <h2 className="text-xl font-bold text-[#1B263B]">
              Protector de Pantalla Táctil
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Tras 5 minutos sin uso en los tótems del local, muestra el carrusel en reposo con
              precios actualizados y reinicia el carrito.
            </p>
          </div>

          <div className="grid grid-cols-2 md:flex items-center gap-2.5 w-full md:w-auto shrink-0">
            <button
              type="button"
              onClick={abrirVistaPrevia}
              className="w-full md:w-48 h-9 px-4 rounded-xl text-xs font-extrabold bg-[#1034A6] hover:bg-[#0B257A] text-white border-0 shadow-xs transition cursor-pointer flex items-center justify-center gap-2"
            >
              <span>👁</span>
              <span>Vista Previa</span>
            </button>

            <button
              type="button"
              onClick={() => guardarAjuste({ kioscoActivo: !kioscoActivo })}
              className={`w-full md:w-48 h-9 px-4 rounded-xl text-xs font-extrabold border-0 transition cursor-pointer flex items-center justify-center gap-2 ${
                kioscoActivo
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                  : 'bg-[#EBF0FA] hover:bg-[#DCE5F7] text-[#1034A6]'
              }`}
            >
              <span>{kioscoActivo ? '🟢 Activado' : '⚪ Desactivado'}</span>
            </button>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-gray-100">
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

                <div className="pt-4 border-t border-gray-100 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="text-center md:text-left">
              <h3 className="text-sm font-extrabold text-[#1B263B]">
                Imágenes Personalizadas del Carrusel (Opcional)
              </h3>
              <p className="text-[11px] text-gray-500">
                Sube fotos o promos (JPG, PNG o WEBP, máx. 4 MB). Rotarán cada 10 segundos.
              </p>
            </div>

            <label
              className={`w-full md:w-48 h-9 px-4 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center justify-center gap-2 shrink-0 ${
                subiendoFoto
                  ? 'bg-gray-200 text-gray-500 cursor-wait'
                  : 'bg-[#1034A6] hover:bg-[#0B257A] text-white shadow-xs'
              }`}
            >
              <span>{subiendoFoto ? '⏳ Subiendo...' : '📸 + Subir Imagen'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={subiendoFoto}
                onChange={subirFotoKiosco}
                className="hidden"
              />
            </label>
          </div>

          <label className="flex items-center gap-2.5 text-xs font-bold text-[#1B263B] bg-[#F4F7FC] p-3 rounded-xl cursor-pointer">
            <input
              type="checkbox"
              checked={incluirFachadaBase}
              onChange={(e) => guardarAjuste({ incluirFachadaBase: e.target.checked })}
              className="w-4 h-4 accent-[#1034A6] rounded cursor-pointer"
            />
            <span>
              Incluir siempre la fachada ilustrada de Sweet Cream con precios en vivo
            </span>
          </label>

          {imagenesKiosco.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              {imagenesKiosco.map((url, idx) => (
                <div
                  key={`${url}-${idx}`}
                  className="relative group rounded-2xl overflow-hidden border border-[#D0DCEF] aspect-video bg-gray-100"
                >
                  <img
                    src={url}
                    alt={`Fondo kiosco ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => eliminarFotoKiosco(url)}
                    title="Eliminar esta imagen"
                    className="absolute top-1.5 right-1.5 bg-red-600 hover:bg-red-700 text-white text-[10px] font-black px-2 py-1 rounded-lg shadow-md cursor-pointer"
                  >
                    ✕ Quitar
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* BOTÓN DE UN CLIC PARA VINCULAR/DESVINCULAR ESTE DISPOSITIVO COMO TÓTEM */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-amber-50 border border-amber-200 p-3.5 rounded-2xl">
            <div className="text-center sm:text-left">
              <p className="text-xs font-extrabold text-[#1B263B]">
                Registro de esta pantalla táctil
              </p>
              <p className="text-[11px] text-gray-600">
                Actívalo únicamente en los monitores o tótems instalados dentro de la heladería y
                pulsa <strong>F11</strong> para obtener la pantalla completa.
              </p>
            </div>

            <button
              type="button"
              onClick={alternarRegistroTotem}
              className={`w-full sm:w-auto h-9 px-4 rounded-xl text-xs font-extrabold transition cursor-pointer shrink-0 flex items-center justify-center gap-2 ${
                esteEquipoEsTotem
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                  : 'bg-[#1034A6] hover:bg-[#0B257A] text-white shadow-xs'
              }`}
            >
              {esteEquipoEsTotem
                ? '✅ Tótem Vinculado (Desvincular)'
                : '🖥️ Vincular esta pantalla como Tótem'}
            </button>
          </div>
        </div>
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
      <ProtectorPantallaKiosco activoInicial={kioscoActivo} soloVistaPrevia={true} />
    </section>
  );
}


