/**
 * @fileoverview Barra lateral del carrito y boleta detallada con colores dinámicos de temática.
 * @module components/catalogo/CarritoPedido
 */

'use client';

import { useState } from 'react';

const limpiarBarra = (texto) => (texto || '').replace(/&#x2F;/g, '/');

export default function CarritoPedido({
  saborActual,
  carrito,
  quitarDelCarrito,
  totalEstimado,
  confirmarPedido,
  nombreCliente,
  setNombreCliente,
  telefonoCliente,
  setTelefonoCliente,
  metodoPago,
  setMetodoPago,
  metodosPagoActivos,
  pagoActual,
  errorPedido,
  procesando,
  ordenConfirmada,
  itemsBoleta,
  alCancelarOrden,
}) {
  const [cancelando, setCancelando] = useState(false);

    const construirUrlWhatsapp = () => {
    if (!ordenConfirmada) return '#';
    const detalleLista = itemsBoleta
      .map((i) => `• ${i.cantidad}x ${i.nombre} ($${(i.precio * i.cantidad).toLocaleString('es-CL')})`)
      .join('\n');

    const mensaje = [
      `Hola Sweet Cream! Acabo de realizar un pedido web:`,
      `*Orden:* ${ordenConfirmada.ordenId}`,
      `*Cliente:* ${ordenConfirmada.cliente}`,
      `*Sabor base:* ${ordenConfirmada.sabor}`,
      `*Detalle:*\n${detalleLista}`,
      `*Total:* $${ordenConfirmada.totalVerificado.toLocaleString('es-CL')}`,
      `*Pago:* ${limpiarBarra(ordenConfirmada.metodoPago)}`,
    ].join('\n');

    const dominio = 'https://' + 'wa.me/';
    const telefono = '56941338408';
    return dominio + telefono + '?text=' + encodeURIComponent(mensaje);
  };

  const manejarCancelacion = async () => {
    if (!ordenConfirmada?.ordenId) return;
    setCancelando(true);
    try {
      const res = await fetch('/api/pedidos', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ordenId: ordenConfirmada.ordenId }),
      });
      if (res.ok && alCancelarOrden) {
        alCancelarOrden();
      }
    } catch {} finally {
      setCancelando(false);
    }
  };

  return (
    <aside
      style={{ borderColor: 'var(--color-primario-suave)' }}
      className="bg-white rounded-3xl p-6 shadow-lg border-2 sticky top-28 space-y-5"
    >
      <div className="border-b border-gray-100 pb-3 text-center md:text-left">
        <h3 className="text-xl font-extrabold text-[#2D232E]">Tu Pedido Sweet Cream</h3>
        {saborActual && (
          <p className="text-xs text-gray-500 mt-0.5">
            Sabor base: <strong className="text-[#2D232E]">{saborActual.nombre}</strong>
          </p>
        )}
      </div>



      {carrito.length === 0 && !ordenConfirmada && (
        <p
          style={{ backgroundColor: 'var(--color-fondo)' }}
          className="text-sm text-gray-500 text-center py-6 rounded-2xl"
        >
          Agrega un helado de la carta o arma el tuyo desde cero.
        </p>
      )}

      {carrito.length > 0 && (
        <>
          <ul className="divide-y divide-gray-100 max-h-60 overflow-y-auto">
            {carrito.map((item) => (
              <li key={item.uid} className="py-2.5 flex justify-between items-start gap-2 text-xs">
                <div>
                  <p className="font-bold text-[#2D232E]">
                    {item.cantidad}x {item.nombre}
                  </p>
                  <span className="text-gray-500">
                    ${(item.precio * item.cantidad).toLocaleString('es-CL')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => quitarDelCarrito(item.uid)}
                  className="text-red-500 font-bold hover:underline cursor-pointer"
                >
                  Quitar
                </button>
              </li>
            ))}
          </ul>

          <div className="pt-3 border-t border-gray-100 flex justify-between items-center">
            <span className="font-bold text-sm text-gray-600">Total estimado</span>
            <span style={{ color: 'var(--color-primario)' }} className="text-2xl font-extrabold">
              ${totalEstimado.toLocaleString('es-CL')}
            </span>
          </div>

          <form onSubmit={confirmarPedido} className="space-y-3">
            <div>
              <label className="block text-xs font-bold mb-1">Nombre para retirar</label>
              <input
                type="text"
                required
                maxLength={50}
                value={nombreCliente}
                onChange={(e) => setNombreCliente(e.target.value)}
                placeholder="Tu nombre"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Teléfono / WhatsApp</label>
              <input
                type="tel"
                required
                maxLength={20}
                value={telefonoCliente}
                onChange={(e) => setTelefonoCliente(e.target.value)}
                placeholder="Ej: 912345678"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1">Método de pago</label>
              <select
                value={metodoPago}
                onChange={(e) => setMetodoPago(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm bg-white"
              >
                {metodosPagoActivos.map((m) => (
                  <option key={m.id} value={m.nombre}>
                    {limpiarBarra(m.nombre)}
                  </option>
                ))}
              </select>
              {pagoActual?.instrucciones && (
                <p className="text-[11px] text-gray-500 mt-1">
                  {limpiarBarra(pagoActual.instrucciones)}
                </p>
              )}
            </div>

            {errorPedido && (
              <p className="text-xs font-bold text-red-600 bg-red-50 p-2.5 rounded-xl">
                {errorPedido}
              </p>
            )}

            <button
              type="submit"
              disabled={procesando}
              style={{ backgroundColor: 'var(--color-primario)' }}
              className="w-full hover:opacity-90 text-white font-bold py-3.5 rounded-2xl shadow-md transition cursor-pointer"
            >
              {procesando ? 'Enviando pedido...' : 'Confirmar Pedido'}
            </button>
          </form>
        </>
      )}

      {/* Boleta Detallada con borde dinámico según temática */}
      {ordenConfirmada && (
        <div
          style={{
            backgroundColor: 'var(--color-fondo)',
            borderColor: 'var(--color-primario)',
          }}
          className="border-2 border-dashed rounded-2xl p-5 space-y-3.5 text-left shadow-xs"
        >
          <div className="text-center border-b border-dashed border-gray-300 pb-3">
            <span
              style={{ backgroundColor: 'var(--color-primario)' }}
              className="inline-block text-white text-[11px] font-extrabold uppercase px-3 py-1 rounded-full mb-1"
            >
              ✓ Comprobante de Pedido
            </span>
            <p className="text-2xl font-extrabold text-[#2D232E] tracking-wide">
              {ordenConfirmada.ordenId}
            </p>
            <p className="text-[11px] text-gray-500">Sweet Cream • Orompello 563, Concepción</p>
          </div>

          <div className="text-xs space-y-1 text-gray-700">
            <p>
              <strong>Cliente:</strong> {ordenConfirmada.cliente}
            </p>
            <p>
              <strong>Sabor base:</strong> {ordenConfirmada.sabor}
            </p>
            <p>
              <strong>Método de pago:</strong> {limpiarBarra(ordenConfirmada.metodoPago)}
            </p>
          </div>

          <div className="border-t border-b border-dashed border-gray-300 py-2.5 space-y-1.5">
            <p className="text-[11px] font-extrabold uppercase text-gray-500">Detalle del pedido:</p>
            {itemsBoleta.map((item) => (
              <div key={item.uid} className="flex justify-between items-start gap-2 text-xs">
                <span className="text-[#2D232E] font-medium">
                  {item.cantidad}x {item.nombre}
                </span>
                <span className="font-bold text-[#2D232E] shrink-0">
                  ${(item.precio * item.cantidad).toLocaleString('es-CL')}
                </span>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center pt-1">
            <span className="text-sm font-extrabold text-[#2D232E]">TOTAL A PAGAR</span>
            <span style={{ color: 'var(--color-primario)' }} className="text-xl font-extrabold">
              ${ordenConfirmada.totalVerificado.toLocaleString('es-CL')}
            </span>
          </div>

          <div className="space-y-2 pt-2">
            <a
              href={construirUrlWhatsapp()}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-center bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold text-xs py-3 rounded-xl shadow-xs transition"
            >
              📲 Enviar Boleta por WhatsApp
            </a>

            <button
              type="button"
              disabled={cancelando}
              onClick={manejarCancelacion}
              className="w-full text-center text-[11px] font-bold text-red-600 hover:bg-red-50 py-2 rounded-xl transition cursor-pointer"
            >
              {cancelando ? 'Cancelando...' : '✕ Cancelar este pedido'}
            </button>
          </div>
        </div>
      )}
    </aside>
  );
}
