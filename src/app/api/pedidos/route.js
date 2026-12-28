/**
 * @fileoverview Endpoint seguro para crear, consultar, actualizar y cerrar caja de pedidos.
 * @module app/api/pedidos/route
 */

import { NextResponse } from 'next/server';
import { sanitizarTexto, verificarIntegridadPedido } from '@/lib/seguridad';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const clave = (searchParams.get('clave') || '').trim();

  if (clave !== (process.env.ADMIN_PASSWORD || '').trim()) {
    return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
  }

  try {
    const { data, error } = await supabaseAdmin
      .from('pedidos')
      .select('*')
      .order('creado_en', { ascending: false });

    if (error) throw error;
    return NextResponse.json({ pedidos: data || [] }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Error al obtener pedidos.' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    const nombreCliente = sanitizarTexto(body.nombreCliente, 50);
    const telefonoCliente = sanitizarTexto(body.telefonoCliente, 20);
    const saborSeleccionado = sanitizarTexto(body.saborSeleccionado, 40);
    const metodoPago = sanitizarTexto(body.metodoPago, 40) || 'JUNAEB / Local';

    if (!nombreCliente || !telefonoCliente) {
      return NextResponse.json(
        { error: 'Por favor ingresa tu nombre y teléfono para confirmar.' },
        { status: 400 }
      );
    }

    const auditoria = await verificarIntegridadPedido(body.items);

    if (!auditoria.esValido) {
      return NextResponse.json({ error: auditoria.error }, { status: 400 });
    }

    const ordenId = `SC-${Math.floor(1000 + Math.random() * 9000)}`;
    const detalleTexto = body.items
      .map((item) => `${item.cantidad}x ${sanitizarTexto(item.nombre, 120)}`)
      .join(', ');

    const { error } = await supabaseAdmin.from('pedidos').insert([
      {
        orden_id: ordenId,
        cliente: nombreCliente,
        telefono: telefonoCliente,
        sabor: saborSeleccionado,
        detalle: detalleTexto,
        total: auditoria.totalVerificado,
        metodo_pago: metodoPago,
        estado_pago: 'Por Pagar',
      },
    ]);

    if (error) throw error;

    return NextResponse.json(
      {
        mensaje: 'Pedido registrado con éxito.',
        ordenId,
        totalVerificado: auditoria.totalVerificado,
        cliente: nombreCliente,
        sabor: saborSeleccionado,
        metodoPago,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: 'Error interno al procesar el pedido.' }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();

    if ((body.clave || '').trim() !== (process.env.ADMIN_PASSWORD || '').trim()) {
      return NextResponse.json({ error: 'Contraseña incorrecta.' }, { status: 401 });
    }

    const nuevoEstado = body.estadoPago === 'Pagado' ? 'Pagado' : 'Por Pagar';

    const { error } = await supabaseAdmin
      .from('pedidos')
      .update({ estado_pago: nuevoEstado })
      .eq('id', body.id);

    if (error) throw error;

    return NextResponse.json({ mensaje: 'Estado de pago actualizado.' }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Error al actualizar estado.' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const body = await request.json();

    if (body.cerrarCaja) {
      if ((body.clave || '').trim() !== (process.env.ADMIN_PASSWORD || '').trim()) {
        return NextResponse.json({ error: 'Contraseña incorrecta.' }, { status: 401 });
      }
      const { error } = await supabaseAdmin
        .from('pedidos')
        .delete()
        .gte('creado_en', '1970-01-01T00:00:00Z');

      if (error) throw error;
      return NextResponse.json({ mensaje: 'Caja cerrada: todos los pedidos fueron limpiados.' }, { status: 200 });
    }

    const ordenId = sanitizarTexto(body.ordenId, 20);
    if (!ordenId) {
      return NextResponse.json({ error: 'Código de orden inválido.' }, { status: 400 });
    }

    const { error } = await supabaseAdmin.from('pedidos').delete().eq('orden_id', ordenId);
    if (error) throw error;

    return NextResponse.json({ mensaje: 'Pedido cancelado.' }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Error al procesar eliminación.' }, { status: 500 });
  }
}

