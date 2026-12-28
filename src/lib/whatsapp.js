/**
 * @fileoverview Utilidad modular para formatear órdenes verificadas hacia la API de WhatsApp.
 * @module lib/whatsapp
 */

const TELEFONO_LOCAL = '56922094862';

export function generarUrlWhatsApp(datosOrden, itemsDetalle) {
  const listaProductos = itemsDetalle
    .map(
      (item) =>
        '• ' +
        item.cantidad +
        'x ' +
        item.nombre +
        ' ($' +
        (item.precio * item.cantidad).toLocaleString('es-CL') +
        ')'
    )
    .join('\n');

  const mensaje = [
    '*BOLETA DIGITAL SWEET CREAM (' + datosOrden.ordenId + ')* 🍦',
    'Fecha: ' + datosOrden.fechaEmision,
    '',
    '*Cliente:* ' + datosOrden.cliente,
    '*Teléfono cliente:* ' + datosOrden.telefono,
    '*Sabor base:* ' + datosOrden.sabor,
    '*Detalle del pedido:*',
    listaProductos,
    '',
    '*Total verificado:* $' + datosOrden.totalOficial.toLocaleString('es-CL'),
    '*Método de pago:* ' + datosOrden.metodoPago,
    '_Retiro en Orompello 563, Concepción_',
  ].join('\n');

  const url = new URL('https://whatsapp.com');
  url.searchParams.set('phone', TELEFONO_LOCAL);
  url.searchParams.set('text', mensaje);
  return url.toString();
}
