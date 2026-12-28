/**
 * @fileoverview Módulo de seguridad informática para validación de datos, XSS y auditoría de precios.
 * @module lib/seguridad
 */

import { CATALOGO_PRODUCTOS } from '@/data/catalogo';
import { BASES_DESDE_CERO, INGREDIENTES_EXTRAS } from '@/data/ingredientes';
import { supabaseAdmin } from '@/lib/supabase';

export function sanitizarTexto(texto, longitudMaxima = 300) {
  if (typeof texto !== 'string') return '';

  return texto
    .trim()
    .slice(0, longitudMaxima)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

export async function verificarIntegridadPedido(itemsCarrito) {
  if (!Array.isArray(itemsCarrito) || itemsCarrito.length === 0) {
    return { esValido: false, totalVerificado: 0, error: 'El carrito está vacío.' };
  }

  let listaProductos = [...CATALOGO_PRODUCTOS, ...BASES_DESDE_CERO];
  let listaExtras = [...INGREDIENTES_EXTRAS];

  try {
    const [{ data: prodsDb }, { data: ingDb }] = await Promise.all([
      supabaseAdmin.from('productos_carta').select('id, precio'),
      supabaseAdmin.from('ingredientes').select('id, tipo, precio'),
    ]);

    const basesDb = (ingDb || []).filter((i) => i.tipo === 'base');
    const extrasDb = (ingDb || []).filter((i) => i.tipo === 'extra');

    listaProductos = [
      ...(prodsDb && prodsDb.length > 0 ? prodsDb : CATALOGO_PRODUCTOS),
      ...(basesDb.length > 0 ? basesDb : BASES_DESDE_CERO),
    ];

    if (extrasDb.length > 0) listaExtras = extrasDb;
  } catch {}

  let totalVerificado = 0;

  for (const item of itemsCarrito) {
    const productoReal = listaProductos.find((p) => p.id === item.id);
    const cantidad = Number(item.cantidad);

    if (!productoReal || !Number.isInteger(cantidad) || cantidad <= 0 || cantidad > 20) {
      return { esValido: false, totalVerificado: 0, error: 'Producto o cantidad inválida.' };
    }

    let costoExtras = 0;
    if (Array.isArray(item.extrasIds)) {
      for (const extraId of item.extrasIds) {
        const extraReal = listaExtras.find((e) => e.id === extraId);
        if (!extraReal) {
          return { esValido: false, totalVerificado: 0, error: 'Ingrediente extra inválido.' };
        }
        costoExtras += extraReal.precio;
      }
    }

    totalVerificado += (productoReal.precio + costoExtras) * cantidad;
  }

  return { esValido: true, totalVerificado };
}
