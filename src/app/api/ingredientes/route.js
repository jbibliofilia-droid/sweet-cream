/**
 * @fileoverview Endpoint seguro para leer y administrar ingredientes, toppings y bases desde /admin.
 * @module app/api/ingredientes/route
 */

import { NextResponse } from 'next/server';
import { sanitizarTexto } from '@/lib/seguridad';
import { supabaseAdmin } from '@/lib/supabase';
import { autorizarPeticionAdmin } from '@/lib/seguridadAdmin';

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('ingredientes')
      .select('id, nombre, tipo, precio')
      .order('creado_en', { ascending: true });

    if (error) throw error;

    const extras = (data || []).filter((i) => i.tipo === 'extra');
    const incluidos = (data || []).filter((i) => i.tipo === 'incluido');
    const bases = (data || []).filter((i) => i.tipo === 'base');

    return NextResponse.json({ extras, incluidos, bases }, { status: 200 });
  } catch {
    return NextResponse.json({ extras: [], incluidos: [], bases: [] }, { status: 200 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    if (!autorizarPeticionAdmin(request, body.clave)) {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
    }

    const nombre = sanitizarTexto(body.nombre, 60);
    const tipo = ['extra', 'incluido', 'base'].includes(body.tipo) ? body.tipo : 'extra';
    const precio = tipo === 'incluido' ? 0 : Number(body.precio);

    if (!nombre || Number.isNaN(precio) || precio < 0) {
      return NextResponse.json({ error: 'Completa el nombre y un precio válido.' }, { status: 400 });
    }

    const nombreFinal =
      tipo === 'base' && !nombre.startsWith('Armar desde cero:')
        ? `Armar desde cero: ${nombre}`
        : nombre;

    const { data, error } = await supabaseAdmin
      .from('ingredientes')
      .insert([{ nombre: nombreFinal, tipo, precio }])
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ mensaje: 'Ingrediente guardado.', ingrediente: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Error al guardar ingrediente.' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const body = await request.json();

    if (!autorizarPeticionAdmin(request, body.clave)) {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
    }

    const { error } = await supabaseAdmin.from('ingredientes').delete().eq('id', body.id);
    if (error) throw error;

    return NextResponse.json({ mensaje: 'Ingrediente eliminado.' }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Error al eliminar ingrediente.' }, { status: 500 });
  }
}
