/**
 * @fileoverview Endpoint seguro para leer y administrar fotos del carrusel de clientes.
 * @module app/api/galeria/route
 */

import { NextResponse } from 'next/server';
import { sanitizarTexto } from '@/lib/seguridad';
import { supabaseAdmin } from '@/lib/supabase';
import { autorizarPeticionAdmin } from '@/lib/seguridadAdmin';

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('galeria_clientes')
      .select('id, titulo, descripcion, imagen_url')
      .order('creado_en', { ascending: false });

    if (error || !data || data.length === 0) {
      return NextResponse.json({ fotos: [] }, { status: 200 });
    }

    const formateadas = data.map((f) => ({
      id: f.id,
      url: f.imagen_url,
      alt: `${f.titulo} - Sweet Cream Concepción`,
      titulo: f.titulo,
      descripcion: f.descripcion,
    }));

    return NextResponse.json({ fotos: formateadas }, { status: 200 });
  } catch {
    return NextResponse.json({ fotos: [] }, { status: 200 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    if (!autorizarPeticionAdmin(request, body.clave)) {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
    }

    const titulo = sanitizarTexto(body.titulo, 60);
    const descripcion = sanitizarTexto(body.descripcion, 140);
    const imagenUrl = typeof body.imagenUrl === 'string' ? body.imagenUrl.trim() : '';
    const urlValida = imagenUrl.startsWith('https://') || imagenUrl.startsWith('/');

    if (!titulo || !descripcion || !urlValida) {
      return NextResponse.json({ error: 'Completa el título, descripción y sube una foto válida.' }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from('galeria_clientes')
      .insert([{ titulo, descripcion, imagen_url: imagenUrl }])
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ mensaje: 'Foto agregada al carrusel.', foto: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Error al guardar la foto.' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const body = await request.json();

    if (!autorizarPeticionAdmin(request, body.clave)) {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
    }

    const { error } = await supabaseAdmin.from('galeria_clientes').delete().eq('id', body.id);
    if (error) throw error;

    return NextResponse.json({ mensaje: 'Foto eliminada del carrusel.' }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Error al eliminar la foto.' }, { status: 500 });
  }
}
