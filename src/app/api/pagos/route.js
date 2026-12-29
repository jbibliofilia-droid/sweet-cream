/**
 * @fileoverview Endpoint seguro para consultar y activar/desactivar métodos de pago desde /admin.
 * @module app/api/pagos/route
 */

import { NextResponse } from 'next/server';
import { sanitizarTexto } from '@/lib/seguridad';
import { supabaseAdmin } from '@/lib/supabase';
import { autorizarPeticionAdmin } from '@/lib/seguridadAdmin';

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('metodos_pago')
      .select('id, nombre, instrucciones, activo')
      .order('nombre', { ascending: true });

    if (error) throw error;
    return NextResponse.json({ metodos: data || [] }, { status: 200 });
  } catch {
    return NextResponse.json({ metodos: [] }, { status: 200 });
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();

    if (!autorizarPeticionAdmin(request, body.clave)) {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
    }

    const actualizaciones = { activo: Boolean(body.activo) };
    if (typeof body.instrucciones === 'string') {
      actualizaciones.instrucciones = sanitizarTexto(body.instrucciones, 180);
    }

    const { error } = await supabaseAdmin
      .from('metodos_pago')
      .update(actualizaciones)
      .eq('id', body.id);

    if (error) throw error;
    return NextResponse.json({ mensaje: 'Método de pago actualizado.' }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Error al actualizar método de pago.' }, { status: 500 });
  }
}
