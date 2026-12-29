/**
 * @fileoverview Panel de administración en modo sigilo total, sin filtración de datos y sin parpadeo SSR.
 * @module app/admin/page
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import AdminPedidos from '@/components/pagos/AdminPedidos';
import AdminPromos from '@/components/promos/AdminPromos';
import AdminCatalogo from '@/components/catalogo/AdminCatalogo';
import AdminIngredientes from '@/components/catalogo/AdminIngredientes';
import AdminGaleria from '@/components/galeria/AdminGaleria';
import AdminPagos from '@/components/pagos/AdminPagos';
import AdminDecoracion from '@/components/decoracion/AdminDecoracion';
import BovedaCierreAdmin from '@/components/decoracion/BovedaCierreAdmin';

const PESTANAS = [
  { id: 'ventas', label: '📊 Ventas en Vivo' },
  { id: 'sabores', label: '🍦 Sabores' },
  { id: 'carta', label: '🍨 Carta y Toppings' },
  { id: 'banners', label: '📢 Banners' },
  { id: 'diseno', label: '🎨 Diseño y Fotos' },
  { id: 'pagos', label: '💳 Métodos de Pago' },
];

export default function AdminPage() {
  const [correoInput, setCorreoInput] = useState('');
  const [claveInput, setClaveInput] = useState('');
  const [claveActiva, setClaveActiva] = useState('');
  const [autorizado, setAutorizado] = useState(false);
  const [cargandoSesion, setCargandoSesion] = useState(true);
  const [faseBoveda, setFaseBoveda] = useState('cerrado');
  const [verificando, setVerificando] = useState(false);
  const [mostrarClave, setMostrarClave] = useState(false);

  const [pestana, setPestana] = useState('ventas');
  const [sabores, setSabores] = useState([]);
  const [nombre, setNombre] = useState('');
  const [tipo, setTipo] = useState('100% Fruta');
  const [sinAzucar, setSinAzucar] = useState(true);
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });
  const [guardando, setGuardando] = useState(false);

  const cargarSabores = async () => {
    try {
      const res = await fetch('/api/sabores');
      const data = await res.json();
      if (data.sabores) setSabores(data.sabores);
    } catch {}
  };

    useEffect(() => {
    const verificarSesion = async () => {
      try {
        const res = await fetch('/api/admin-auth', { credentials: 'include' });
        if (res.ok) {
          setClaveActiva('cookie-activa');
          setAutorizado(true);
        }
      } catch {} finally {
        setCargandoSesion(false);
      }
    };
    verificarSesion();
    cargarSabores();
  }, []);

  const verificarCredenciales = async (e) => {
    e.preventDefault();
    if (faseBoveda === 'bloqueado') return;
    setVerificando(true);

    try {
      const res = await fetch('/api/admin-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          etapa: 'credenciales',
          correo: correoInput,
          clave: claveInput,
        }),
      });
      const data = await res.json();

      if (res.ok && data.paso1Ok) {
        setClaveActiva(claveInput.trim());
        setCorreoInput('');
        setClaveInput('');
        setMostrarClave(false);
        setFaseBoveda('reto');
      } else {
        setCorreoInput('');
        setClaveInput('');
      }
    } catch {} finally {
      setVerificando(false);
    }
  };

    const manejarDesbloqueo = useCallback(() => {
    setClaveActiva('cookie-activa');
    setAutorizado(true);
  }, []);

  const manejarBloqueoSilencioso = useCallback(() => {
    setClaveActiva('');
    setFaseBoveda('bloqueado');
  }, []);

  const cerrarSesionSegura = async () => {
    try {
      await fetch('/api/admin-auth', { method: 'DELETE' });
    } catch {}
    sessionStorage.removeItem('sc_admin_clave');
    window.close();
    window.location.replace('/');
  };

  const agregarSabor = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setMensaje({ tipo: '', texto: '' });

    try {
      const res = await fetch('/api/sabores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clave: claveActiva,
          nombre,
          tipo,
          sinAzucar,
          colorBadge: '#1034A6',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMensaje({ tipo: 'error', texto: data.error || 'Error al guardar.' });
      } else {
        setMensaje({ tipo: 'exito', texto: '¡Sabor publicado en la portada!' });
        setNombre('');
        cargarSabores();
      }
    } catch {
      setMensaje({ tipo: 'error', texto: 'Error de conexión.' });
    } finally {
      setGuardando(false);
    }
  };

  const borrarSabor = async (id) => {
    try {
      const res = await fetch('/api/sabores', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave: claveActiva, id }),
      });
      if (res.ok) cargarSabores();
    } catch {}
  };

  if (cargandoSesion) return null;

    return (
    <main
      className={`bg-[#F4F7FC] px-4 max-w-4xl mx-auto text-[#1B263B] ${
        !autorizado
          ? 'h-screen overflow-hidden py-5 flex flex-col'
          : 'min-h-screen py-8'
      }`}
    >
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-5 shrink-0 text-center md:text-left">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-widest text-[#1034A6]">
            Gestión de Heladería & Postres
          </span>
          <h1 className="text-3xl font-extrabold text-[#1B263B]">Panel Sweet Cream</h1>
        </div>

        <button
          type="button"
          onClick={cerrarSesionSegura}
          className="w-full md:w-auto bg-white border-2 border-[#1034A6] px-4 py-2.5 rounded-xl text-sm font-extrabold text-[#1034A6] hover:bg-[#1034A6] hover:text-white transition cursor-pointer"
        >
          🔒 Cerrar Panel y Volver a Tienda
        </button>
      </div>

      {!autorizado && (
        <form
          onSubmit={verificarCredenciales}
          className="bg-white p-5 rounded-3xl shadow-sm border-2 border-[#1034A6]/25 mb-5 space-y-4 shrink-0"
        >
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#1034A6] mb-1.5">
                1. Correo de Administrador
              </label>
              <input
                type="email"
                required
                value={correoInput}
                onChange={(e) => setCorreoInput(e.target.value)}
                placeholder="admin@sweetcream.cl"
                className="w-full px-4 py-2.5 rounded-xl border border-[#D0DCEF] focus:outline-none focus:border-[#1034A6]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#1034A6] mb-1.5">
                2. Contraseña de Administrador
              </label>
              <div className="relative flex items-center">
                <input
                  type={mostrarClave ? 'text' : 'password'}
                  required
                  value={claveInput}
                  onChange={(e) => setClaveInput(e.target.value)}
                  placeholder="Ingresa tu clave secreta..."
                  className="w-full px-4 py-2.5 pr-28 rounded-xl border border-[#D0DCEF] focus:outline-none focus:border-[#1034A6]"
                />
                <button
                  type="button"
                  onClick={() => setMostrarClave(!mostrarClave)}
                  className="absolute right-2 bg-[#EBF0FA] hover:bg-[#DCE5F7] text-[#1034A6] text-xs font-bold px-3 py-1.5 rounded-lg transition cursor-pointer"
                >
                  {mostrarClave ? '🙈 Ocultar' : '👁 Mostrar'}
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={verificando}
            className="w-full bg-[#1034A6] hover:opacity-90 text-white font-bold py-2.5 rounded-xl transition cursor-pointer text-sm"
          >
            {verificando ? 'Verificando...' : '✓ Validar Credenciales y Activar Cierre'}
          </button>
        </form>
      )}

     {/* Precarga silenciosa de montos mientras el usuario escribe la palabra clave */}
      {!autorizado && faseBoveda === 'reto' && (
        <div className="hidden" aria-hidden="true">
          <AdminPedidos clave="cookie-activa" />
        </div>
      )}


      {!autorizado && (
        <div className="relative flex-1 flex flex-col min-h-0 overflow-hidden rounded-3xl">
          <div className="relative z-20 flex-1 flex flex-col min-h-0">
            <BovedaCierreAdmin
              fase={faseBoveda}
              alDesbloquear={manejarDesbloqueo}
              alBloquear={manejarBloqueoSilencioso}
            />
          </div>

          <div
            aria-hidden="true"
            className="absolute inset-0 z-10 p-4 space-y-4 pointer-events-none select-none"
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {PESTANAS.map((tab) => (
                <span
                  key={tab.id}
                  className="w-full flex items-center justify-center text-center px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold bg-white text-[#1B263B] border border-[#D0DCEF]"
                >
                  {tab.label}
                </span>
              ))}
            </div>
            <div className="bg-white p-6 rounded-3xl border border-[#D0DCEF] h-64" />
          </div>
        </div>
      )}

      {!autorizado && faseBoveda === 'reto' && claveActiva && (
        <div className="hidden" aria-hidden="true">
          <AdminPedidos clave={claveActiva} />
        </div>
      )}

        {autorizado && (
        <>
          <div className="bg-white p-4 rounded-2xl shadow-2xs border border-[#1034A6]/25 mb-6 flex flex-col md:flex-row items-center justify-center md:justify-between text-center md:text-left gap-1.5 text-xs font-bold text-[#1034A6]">
            <span>🛡️ Bóveda abierta • Sesión administrativa activa</span>
            <span className="text-gray-500 font-normal">
              Permanece abierta al recargar • Pulsa &ldquo;Cerrar Panel&rdquo; arriba para salir
            </span>
          </div>


          <nav aria-label="Secciones del panel" className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-8">
            {PESTANAS.map((tab) => {
              const activa = pestana === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPestana(tab.id)}
                  className={`w-full flex items-center justify-center text-center px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                    activa
                      ? 'bg-[#1034A6] text-white shadow-md'
                      : 'bg-white text-[#1B263B] border border-[#D0DCEF] hover:border-[#1034A6]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className={pestana === 'ventas' ? 'block' : 'hidden'}>
            <AdminPedidos clave={claveActiva} />
          </div>

          <div className={pestana === 'sabores' ? 'block space-y-6' : 'hidden'}>
            <form
              onSubmit={agregarSabor}
              className="bg-white p-6 rounded-3xl shadow-md border border-[#D0DCEF] space-y-4"
            >
              <h2 className="text-lg sm:text-xl font-bold text-center md:text-left">
                Publicar Nuevo Sabor <span className="text-xs sm:text-sm font-semibold text-gray-500">(Cada 48 hrs)</span>
              </h2>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">Nombre del sabor</label>
                  <input
                    type="text"
                    required
                    maxLength={40}
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej: Mango Maracuyá Natural"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Categoría</label>
                  <select
                    value={tipo}
                    onChange={(e) => setTipo(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
                  >
                    <option value="100% Fruta">100% Fruta</option>
                    <option value="Vegano">Vegano</option>
                    <option value="Especialidad">Especialidad</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sinAzucar}
                    onChange={(e) => setSinAzucar(e.target.checked)}
                    className="w-4 h-4 accent-[#1034A6]"
                  />
                  Opción Sin Azúcar Añadida
                </label>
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
                {guardando ? 'Guardando...' : '+ Agregar a Sabores de Hoy'}
              </button>
            </form>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-[#D0DCEF]">
              <h3 className="text-lg font-bold mb-4 text-center md:text-left">Sabores Activos Actualmente</h3>
              <ul className="divide-y divide-gray-100">
                {sabores.map((s) => (
                  <li key={s.id} className="py-3 flex justify-between items-center">
                    <div>
                      <p className="font-bold">{s.nombre}</p>
                      <span className="text-xs text-gray-500">
                        {s.tipo} {s.sinAzucar ? '• Sin Azúcar' : ''}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => borrarSabor(s.id)}
                      className="text-xs font-bold text-[#1034A6] hover:bg-[#EBF0FA] px-3 py-1.5 rounded-lg cursor-pointer"
                    >
                      Quitar
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className={pestana === 'carta' ? 'block' : 'hidden'}>
            <AdminCatalogo clave={claveActiva} />
            <AdminIngredientes clave={claveActiva} />
          </div>

          <div className={pestana === 'banners' ? 'block' : 'hidden'}>
            <AdminPromos clave={claveActiva} />
          </div>

          <div className={pestana === 'diseno' ? 'block' : 'hidden'}>
            <AdminDecoracion clave={claveActiva} />
            <AdminGaleria clave={claveActiva} />
          </div>

          <div className={pestana === 'pagos' ? 'block' : 'hidden'}>
            <AdminPagos clave={claveActiva} />
          </div>
        </>
      )}
    </main>
  );
}


