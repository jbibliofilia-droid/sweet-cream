/**
 * @fileoverview Endpoint seguro para decoración lateral y paleta de colores global.
 * @module app/api/decoracion/route
 */

import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { autorizarPeticionAdmin } from '@/lib/seguridadAdmin';

const TEMAS_VALIDOS = [
  'normal',
  'fiestasPatrias',
  'halloween',
  'navidad',
  'finDeAno',
  'enamorados',
  'aniversario',
  'diaFamilia',
];

const PALETAS_VALIDAS = [
  'frambuesa',
  'pistacho',
  'mango',
  'chocolate',
  'arandano',
  'egipcio',
  'retrofuturismo',
  'sameDream',
];

export async function GET() {
  try {
    const { data } = await supabaseAdmin
      .from('configuracion_sitio')
      .select('clave, valor');

    const mapa = {};
    (data || []).forEach((row) => {
      mapa[row.clave] = row.valor;
    });

    return NextResponse.json(
      {
        tema: mapa.decoracion_lateral || 'normal',
        paleta: mapa.paleta_colores || 'frambuesa',
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json({ tema: 'normal', paleta: 'frambuesa' }, { status: 200 });
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();

    if (!autorizarPeticionAdmin(request, body.clave)) {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
    }

    if (body.tema) {
      const tema = TEMAS_VALIDOS.includes(body.tema) ? body.tema : 'normal';
      await supabaseAdmin
        .from('configuracion_sitio')
        .upsert({ clave: 'decoracion_lateral', valor: tema, actualizado_en: new Date().toISOString() });
    }

    if (body.paleta) {
      const paleta = PALETAS_VALIDAS.includes(body.paleta) ? body.paleta : 'frambuesa';
      await supabaseAdmin
        .from('configuracion_sitio')
        .upsert({ clave: 'paleta_colores', valor: paleta, actualizado_en: new Date().toISOString() });
    }

    return NextResponse.json({ mensaje: 'Apariencia actualizada.' }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Error al guardar apariencia.' }, { status: 500 });
  }
}
