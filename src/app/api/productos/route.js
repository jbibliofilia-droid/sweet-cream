/**
 * @fileoverview Endpoint seguro para leer y administrar los productos de la carta.
 * @module app/api/productos/route
 */

import { NextResponse } from 'next/server';
import { sanitizarTexto } from '@/lib/seguridad';
import { supabaseAdmin } from '@/lib/supabase';
import { CATALOGO_PRODUCTOS } from '@/data/catalogo';
import { autorizarPeticionAdmin } from '@/lib/seguridadAdmin';

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('productos_carta')
      .select('id, nombre, descripcion, precio, acepta_junaeb, en_promocion, imagen_url')
      .order('creado_en', { ascending: true });

    if (error || !data || data.length === 0) {
      return NextResponse.json({ productos: [] }, { status: 200 });
    }

    const formateados = data.map((p) => ({
      id: p.id,
      nombre: p.nombre,
      descripcion: p.descripcion,
      precio: p.precio,
      aceptaJunaeb: p.acepta_junaeb,
      enPromocion: Boolean(p.en_promocion),
      imagen: p.imagen_url,
      alt: `${p.nombre} en Sweet Cream Concepción`,
    }));

    return NextResponse.json({ productos: formateados }, { status: 200 });
  } catch {
    return NextResponse.json({ productos: CATALOGO_PRODUCTOS }, { status: 200 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    if (!autorizarPeticionAdmin(request, body.clave)) {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
    }

    const nombre = sanitizarTexto(body.nombre, 60);
    const descripcion = sanitizarTexto(body.descripcion, 160);
    const precio = Number(body.precio);
    const aceptaJunaeb = Boolean(body.aceptaJunaeb);
    const enPromocion = Boolean(body.enPromocion);
    const imagenUrl = typeof body.imagenUrl === 'string' ? body.imagenUrl.trim() : '';
    const urlValida = imagenUrl.startsWith('https://') || imagenUrl.startsWith('/');

    if (!nombre || !descripcion || !Number.isInteger(precio) || precio <= 0 || !urlValida) {
      return NextResponse.json({ error: 'Completa todos los campos y sube una foto válida.' }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from('productos_carta')
      .insert([
        {
          nombre,
          descripcion,
          precio,
          acepta_junaeb: aceptaJunaeb,
          en_promocion: enPromocion,
          imagen_url: imagenUrl,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ mensaje: 'Producto agregado a la carta.', producto: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Error al guardar el producto.' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const body = await request.json();

    if (!autorizarPeticionAdmin(request, body.clave)) {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
    }

    const { error } = await supabaseAdmin.from('productos_carta').delete().eq('id', body.id);
    if (error) throw error;

    return NextResponse.json({ mensaje: 'Producto eliminado.' }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Error al eliminar producto.' }, { status: 500 });
  }
}
