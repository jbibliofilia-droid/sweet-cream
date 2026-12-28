/**
 * @fileoverview Comprobante digital con logo que reinicia el carrito al enviarse por WhatsApp.
 * @module components/pagos/BoletaDigital
 */

'use client';

export default function BoletaDigital({ orden, itemsComprados, instruccionesPago, alSeguirAgregando, alCancelarPedido }) {
  if (!orden) return null;

  return (
    <div className="mt-5 p-5 rounded-3xl bg-[#FFF9F2] border-2 border-dashed border-[#FF4D79]/40 text-xs text-[#2D232E] shadow-sm space-y-3">
      {/* Encabezado con Logo */}
      <div className="flex items-center justify-between border-b border-gray-200 pb-3">
        <div className="flex items-center gap-2.5">
          <img
            src="/images/logo.png"
            alt="Logo Sweet Cream"
            className="w-11 h-11 rounded-full object-cover border border-white shadow-xs"
          />
          <div>
            <p className="font-extrabold text-sm text-[#FF4D79]">Sweet Cream Concepción</p>
            <p className="text-[11px] text-gray-500">Orompello 563 • Concepción</p>
          </div>
        </div>
        <div className="text-right">
          <span className="bg-[#2D232E] text-white font-bold px-2.5 py-1 rounded-lg text-[11px]">
            {orden.ordenId}
          </span>
          <p className="text-[10px] text-gray-400 mt-1">{orden.fechaEmision}</p>
        </div>
      </div>

      {/* Datos del Cliente */}
      <div className="space-y-1 text-gray-700">
        <p>
          <strong>Cliente:</strong> {orden.cliente} ({orden.telefono})
        </p>
        <p>
          <strong>Sabor base:</strong> {orden.sabor}
        </p>
        <p>
          <strong>Pago:</strong> {orden.metodoPago}
        </p>
      </div>

      {/* Desglose de Productos */}
      <ul className="border-y border-gray-200 py-2 space-y-1">
        {itemsComprados.map((item, idx) => (
          <li key={idx} className="flex justify-between">
            <span>
              {item.cantidad}x {item.nombre}
            </span>
            <span className="font-bold">
              ${(item.precio * item.cantidad).toLocaleString('es-CL')}
            </span>
          </li>
        ))}
      </ul>

      {/* Total Oficial */}
      <div className="flex justify-between items-center text-sm font-extrabold text-[#FF4D79]">
        <span>TOTAL VERIFICADO</span>
        <span>${orden.totalOficial.toLocaleString('es-CL')}</span>
      </div>

      {/* Instrucciones del método de pago elegido */}
      {instruccionesPago && (
        <div className="bg-white p-2.5 rounded-xl border border-gray-200 text-[11px] text-gray-600">
          <strong>Instrucciones de pago:</strong> {instruccionesPago}
        </div>
      )}

      {/* Botones de Acción */}
      <div className="space-y-2 pt-1">
        <a
          href={orden.urlWhatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full text-center bg-[#25D366] hover:bg-[#1ebe5d] text-white font-bold py-3 px-4 rounded-xl shadow-sm transition text-sm"
        >
          Enviar Boleta por WhatsApp →
        </a>

        <button
          type="button"
          onClick={alSeguirAgregando}
          className="block w-full text-center bg-white hover:bg-[#FFF9F2] text-[#2D232E] border-2 border-[#2EC4B6] font-bold py-2.5 px-4 rounded-xl transition text-xs cursor-pointer"
        >
          + Agregar más helados a este pedido
        </button>

        <button
          type="button"
          onClick={alCancelarPedido}
          className="block w-full text-center bg-red-50 hover:bg-red-100 text-red-600 font-bold py-2 px-4 rounded-xl transition text-xs cursor-pointer"
        >
          ✕ Cancelar pedido y empezar de cero
        </button>
      </div>
    </div>
  );
}

