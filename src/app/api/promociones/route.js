/**
 * @fileoverview Endpoint seguro para leer y administrar promociones vinculadas a productos.
 * @module app/api/promociones/route
 */

import { NextResponse } from 'next/server';
import { sanitizarTexto } from '@/lib/seguridad';
import { supabaseAdmin } from '@/lib/supabase';
import { autorizarPeticionAdmin } from '@/lib/seguridadAdmin';

const PROMO_RESPALDO = [
  {
    id: 'promo-default',
    etiqueta: 'Especial Verano',
    titulo: '¡Canastillo Gigante + Topping extra gratis todos los miércoles!',
    detalle: 'Válido pagando con JUNAEB, débito o efectivo en Orompello 563.',
    colorFondo: 'rosaClasico',
    productoId: '',
  },
];

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('promociones')
      .select('id, etiqueta, titulo, detalle, color_fondo, producto_id')
      .eq('activa', true)
      .order('creado_en', { ascending: false });

    if (error || !data || data.length === 0) {
      return NextResponse.json({ promociones: PROMO_RESPALDO }, { status: 200 });
    }

    const formateadas = data.map((p) => ({
      id: p.id,
      etiqueta: p.etiqueta,
      titulo: p.titulo,
      detalle: p.detalle,
      colorFondo: p.color_fondo,
      productoId: p.producto_id || '',
    }));

    return NextResponse.json({ promociones: formateadas }, { status: 200 });
  } catch {
    return NextResponse.json({ promociones: PROMO_RESPALDO }, { status: 200 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    if (!autorizarPeticionAdmin(request, body.clave)) {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
    }

    const etiqueta = sanitizarTexto(body.etiqueta, 30);
    const titulo = sanitizarTexto(body.titulo, 90);
    const detalle = sanitizarTexto(body.detalle, 120);
    const productoId = sanitizarTexto(body.productoId || '', 60);
    const temasPermitidos = [
      'rosaClasico',
      'pistachoClasico',
      'mangoClasico',
      'verano',
      'fiestasPatrias',
      'halloween',
      'navidad',
      'finDeAno',
      'enamorados',
      'aniversario',
      'vueltaAClases',
      'diaFamilia',
    ];
    const colorFondo = temasPermitidos.includes(body.colorFondo) ? body.colorFondo : 'rosaClasico';

    if (!etiqueta || !titulo || !detalle) {
      return NextResponse.json({ error: 'Completa todos los campos de la promo.' }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from('promociones')
      .insert([
        {
          etiqueta,
          titulo,
          detalle,
          color_fondo: colorFondo,
          producto_id: productoId,
          activa: true,
        },
      ])
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ mensaje: 'Promoción publicada.', promo: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Error al guardar la promoción.' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const body = await request.json();

    if (!autorizarPeticionAdmin(request, body.clave)) {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
    }

    const { error } = await supabaseAdmin.from('promociones').delete().eq('id', body.id);
    if (error) throw error;

    return NextResponse.json({ mensaje: 'Promoción eliminada.' }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Error al eliminar promoción.' }, { status: 500 });
  }
}
