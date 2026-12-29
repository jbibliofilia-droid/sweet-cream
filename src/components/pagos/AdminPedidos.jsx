/**
 * @fileoverview Monitor de pedidos en tiempo real con confirmación de cierre de caja integrada en Azul Egipcio.
 * @module components/pagos/AdminPedidos
 */

'use client';

import { useState, useEffect } from 'react';

export default function AdminPedidos({ clave, pedidosIniciales = [] }) {
  const [pedidos, setPedidos] = useState(pedidosIniciales);
  const [cargandoInicial, setCargandoInicial] = useState(pedidosIniciales.length === 0);
  const [error, setError] = useState('');
  const [avisoCorreo, setAvisoCorreo] = useState('');
  const [enviandoCorreo, setEnviandoCorreo] = useState(false);
  const [confirmandoCierre, setConfirmandoCierre] = useState(false);
  const [cerrandoCaja, setCerrandoCaja] = useState(false);

  const cargarPedidos = async () => {
    if (!clave || clave.trim().length < 3) return;
    setError('');
    try {
      const res = await fetch(`/api/pedidos?clave=${encodeURIComponent(clave.trim())}`);
      const data = await res.json();
      if (res.ok && data.pedidos) {
        setPedidos(data.pedidos);
      } else if (res.status === 401) {
        setError('Clave incorrecta.');
      }
    } catch {} finally {
      setCargandoInicial(false);
    }
  };

  useEffect(() => {
    if (!clave || clave.trim().length < 3) return;
    cargarPedidos();
    const intervalo = setInterval(cargarPedidos, 12000);
    return () => clearInterval(intervalo);
  }, [clave]);

  const alternarEstadoPago = async (pedido) => {
    setError('');
    const nuevoEstado = pedido.estado_pago === 'Pagado' ? 'Por Pagar' : 'Pagado';
    try {
      const res = await fetch('/api/pedidos', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave: clave.trim(), id: pedido.id, estadoPago: nuevoEstado }),
      });
      const data = await res.json();
      if (res.ok) {
        cargarPedidos();
      } else {
        setError(data.error || 'No se pudo cambiar el estado. Revisa tu contraseña.');
      }
    } catch {
      setError('Error de conexión.');
    }
  };

  const enviarReporteCorreo = async () => {
    setError('');
    setAvisoCorreo('');
    setEnviandoCorreo(true);
    try {
      const res = await fetch('/api/pedidos/reporte', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave: clave.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'No se pudo enviar el correo.');
      } else {
        setAvisoCorreo(data.mensaje);
      }
    } catch {
      setError('Error de conexión al enviar reporte.');
    } finally {
      setEnviandoCorreo(false);
    }
  };

  const ejecutarCierreCaja = async () => {
    setCerrandoCaja(true);
    setError('');
    setAvisoCorreo('');
    try {
      const res = await fetch('/api/pedidos', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clave: clave.trim(), cerrarCaja: true }),
      });
      const data = await res.json();
      if (res.ok) {
        setPedidos([]);
        setConfirmandoCierre(false);
        setAvisoCorreo(data.mensaje);
      } else {
        setError(data.error || 'No se pudo cerrar la caja.');
      }
    } catch {
      setError('Error de conexión al cerrar caja.');
    } finally {
      setCerrandoCaja(false);
    }
  };

  const totalPagado = pedidos
    .filter((p) => p.estado_pago === 'Pagado')
    .reduce((acc, p) => acc + p.total, 0);

  const totalPorPagar = pedidos
    .filter((p) => p.estado_pago === 'Por Pagar')
    .reduce((acc, p) => acc + p.total, 0);

  return (
    <section className="mb-10 bg-white p-6 rounded-3xl shadow-md border-2 border-[#D0DCEF] space-y-5">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 text-center md:text-left">
        <div>
          <h2 className="text-xl font-extrabold text-[#1B263B]">Monitor de Ventas en Tiempo Real</h2>
          <p className="text-xs text-gray-500">Se actualiza automáticamente cada 12 segundos</p>
        </div>

        <div className="grid grid-cols-2 md:flex items-center gap-2.5 w-full md:w-auto">
          <button
            type="button"
            onClick={enviarReporteCorreo}
            disabled={enviandoCorreo}
            className="w-full md:w-48 flex items-center justify-center bg-[#1034A6] hover:opacity-90 text-white text-xs font-bold px-3 py-2.5 rounded-xl transition cursor-pointer"
          >
            {enviandoCorreo ? 'Enviando...' : '✉️ Enviar Cierre'}
          </button>

          <button
            type="button"
            onClick={cargarPedidos}
            className="w-full md:w-48 flex items-center justify-center bg-[#EBF0FA] hover:bg-[#DCE5F7] text-[#1034A6] text-xs font-bold px-3 py-2.5 rounded-xl transition cursor-pointer"
          >
            ↻ Actualizar ahora
          </button>
        </div>
      </div>

      {avisoCorreo && (
        <p className="text-xs font-bold text-[#1034A6] bg-[#EBF0FA] border border-[#1034A6]/25 p-3 rounded-xl">
          {avisoCorreo}
        </p>
      )}

    {cargandoInicial ? (
        <div className="min-h-[340px] flex flex-col items-center justify-center text-center bg-[#F4F7FC] rounded-2xl border border-[#D0DCEF] p-6 space-y-2">
          <span className="text-sm font-extrabold text-[#1034A6] animate-pulse">
            Sincronizando caja y pedidos en vivo...
          </span>
          <span className="text-xs text-[#3A5A8C]">Conectando con Supabase</span>
        </div>
      ) : (
        <>
          {/* Resumen financiero flotante armonizado en gama Azul Egipcio */}
          <div className="sticky top-4 z-10 bg-white/95 backdrop-blur-xs py-2 rounded-2xl grid sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-[#EBF0FA] border border-[#1034A6]/30 shadow-sm">
              <span className="text-xs font-bold text-[#1034A6] uppercase">
                Ganancia Confirmada (Pagado)
              </span>
              <p className="text-2xl md:text-3xl font-extrabold text-[#1034A6] mt-1">
                ${totalPagado.toLocaleString('es-CL')}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#F4F7FC] border border-[#94B0DA] shadow-sm">
              <span className="text-xs font-bold text-[#3A5A8C] uppercase">
                Pendiente de Cobro (Por Pagar)
              </span>
              <p className="text-2xl md:text-3xl font-extrabold text-[#3A5A8C] mt-1">
                ${totalPorPagar.toLocaleString('es-CL')}
              </p>
            </div>
          </div>

          {error && (
            <p className="text-xs font-bold text-[#1034A6] bg-[#EBF0FA] p-3 rounded-xl">{error}</p>
          )}

          {pedidos.length === 0 && !error ? (
            <p className="text-sm text-[#3A5A8C] text-center py-6 bg-[#F4F7FC] rounded-2xl">
              Aún no hay pedidos registrados.
            </p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {pedidos.map((p) => {
                const pagado = p.estado_pago === 'Pagado';
                return (
                  <li key={p.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="bg-[#1B263B] text-white text-[11px] font-bold px-2 py-0.5 rounded-md">
                          {p.orden_id}
                        </span>
                        <span className="font-extrabold text-sm text-[#1B263B]">{p.cliente}</span>
                        <span className="text-xs text-gray-500">({p.telefono})</span>
                      </div>
                      <p className="text-xs text-gray-700">
                        <strong>Sabor:</strong> {p.sabor} • {p.detalle}
                      </p>
                      <p className="text-[11px] text-gray-500">
                        Método: <strong>{p.metodo_pago}</strong>
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      <span className="font-extrabold text-base text-[#1034A6]">
                        ${p.total.toLocaleString('es-CL')}
                      </span>

                      <button
                        type="button"
                        onClick={() => alternarEstadoPago(p)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition cursor-pointer ${
                          pagado
                            ? 'bg-[#1034A6] text-white hover:opacity-90'
                            : 'bg-white text-[#1034A6] border-2 border-[#1034A6] hover:bg-[#EBF0FA]'
                        }`}
                      >
                        {pagado ? '✓ Pagado' : '⏳ Por Pagar'}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}

      {/* Confirmación flotante por encima del botón sin moverlo */}
      {pedidos.length > 0 && (
        <div className="relative pt-6 border-t border-gray-200 flex flex-col items-center">
          {confirmandoCierre && (
            <div className="absolute bottom-full mb-3 z-20 w-full sm:w-[440px] bg-[#EBF0FA] border-2 border-[#1034A6] rounded-2xl p-4 text-center space-y-3 shadow-xl">
              <p className="text-sm font-extrabold text-[#1B263B]">
                ¿Estás seguro de cerrar la caja?
              </p>
              <p className="text-xs text-[#3A5A8C]">
                Se borrarán permanentemente todos los pedidos pagados y por pagar del monitor.
              </p>
              <div className="flex justify-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={cerrandoCaja}
                  onClick={ejecutarCierreCaja}
                  className="bg-[#1034A6] hover:opacity-90 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl transition cursor-pointer"
                >
                  {cerrandoCaja ? 'Cerrando caja...' : '✓ Sí, cerrar caja'}
                </button>
                <button
                  type="button"
                  disabled={cerrandoCaja}
                  onClick={() => setConfirmandoCierre(false)}
                  className="bg-white border border-[#94B0DA] text-[#1B263B] hover:bg-gray-50 font-bold text-xs px-5 py-2.5 rounded-xl transition cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setConfirmandoCierre((prev) => !prev)}
            className="w-full sm:w-96 bg-white border-2 border-[#1034A6] text-[#1034A6] hover:bg-[#1034A6] hover:text-white font-extrabold text-sm py-3.5 px-8 rounded-2xl shadow-xs transition cursor-pointer"
          >
            🧹 Cerrar Caja
          </button>
        </div>
      )}
    </section>
  );
}


