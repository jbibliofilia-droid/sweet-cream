/**
 * @fileoverview Endpoint seguro para leer y administrar los sabores rotativos en Supabase.
 * @module app/api/sabores/route
 */

import { NextResponse } from 'next/server';
import { sanitizarTexto } from '@/lib/seguridad';
import { supabaseAdmin } from '@/lib/supabase';
import { SABORES_DEL_DIA } from '@/data/catalogo';

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('sabores_rotativos')
      .select('id, nombre, tipo, sin_azucar, color_badge')
      .eq('activo', true)
      .order('actualizado_en', { ascending: false });

    if (error || !data || data.length === 0) {
        return NextResponse.json({ sabores: [] }, { status: 200 });
}


    const formateados = data.map((s) => ({
      id: s.id,
      nombre: s.nombre,
      tipo: s.tipo,
      sinAzucar: s.sin_azucar,
      colorBadge: s.color_badge,
    }));

    return NextResponse.json({ sabores: formateados }, { status: 200 });
  } catch {
    return NextResponse.json({ sabores: [] }, { status: 200 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    if (body.clave !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'Contraseña de administrador incorrecta.' }, { status: 401 });
    }

    const nombre = sanitizarTexto(body.nombre, 50);
    const tipo = sanitizarTexto(body.tipo, 30);
    const sinAzucar = Boolean(body.sinAzucar);
    const colorBadge = /^#[0-9A-Fa-f]{6}$/.test(body.colorBadge) ? body.colorBadge : '#FF4D79';

    if (!nombre || !tipo) {
      return NextResponse.json({ error: 'Completa el nombre y el tipo del sabor.' }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from('sabores_rotativos')
      .insert([{ nombre, tipo, sin_azucar: sinAzucar, color_badge: colorBadge, activo: true }])
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ mensaje: 'Sabor agregado.', sabor: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Error al guardar el sabor.' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const body = await request.json();

    if (body.clave !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
    }

    const { error } = await supabaseAdmin
      .from('sabores_rotativos')
      .delete()
      .eq('id', body.id);

    if (error) throw error;

    return NextResponse.json({ mensaje: 'Sabor eliminado.' }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Error al eliminar el sabor.' }, { status: 500 });
  }
}
