/**
 * @fileoverview Endpoint seguro para decoración lateral, paleta de colores y protector de pantalla kiosco (con imágenes propias).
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

function parsearImagenesKiosco(valorCrudo) {
  if (!valorCrudo) return [];
  try {
    const arr = JSON.parse(valorCrudo);
    return Array.isArray(arr) ? arr.filter((u) => typeof u === 'string' && u.startsWith('http')) : [];
  } catch {
    return [];
  }
}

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
        kioscoActivo: mapa.kiosco_activo === 'true',
        cartelIzqId: mapa.kiosco_cartel_izq || '',
        cartelDerId: mapa.kiosco_cartel_der || '',
        imagenesKiosco: parsearImagenesKiosco(mapa.kiosco_imagenes),
        incluirFachadaBase: mapa.kiosco_incluir_fachada !== 'false',
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        tema: 'normal',
        paleta: 'frambuesa',
        kioscoActivo: false,
        cartelIzqId: '',
        cartelDerId: '',
        imagenesKiosco: [],
        incluirFachadaBase: true,
      },
      { status: 200 }
    );
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();

    if (!autorizarPeticionAdmin(request, body.clave)) {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
    }

    const ahora = new Date().toISOString();

    if (body.tema) {
      const tema = TEMAS_VALIDOS.includes(body.tema) ? body.tema : 'normal';
      await supabaseAdmin
        .from('configuracion_sitio')
        .upsert({ clave: 'decoracion_lateral', valor: tema, actualizado_en: ahora });
    }

    if (body.paleta) {
      const paleta = PALETAS_VALIDAS.includes(body.paleta) ? body.paleta : 'frambuesa';
      await supabaseAdmin
        .from('configuracion_sitio')
        .upsert({ clave: 'paleta_colores', valor: paleta, actualizado_en: ahora });
    }

    if (typeof body.kioscoActivo === 'boolean') {
      await supabaseAdmin
        .from('configuracion_sitio')
        .upsert({
          clave: 'kiosco_activo',
          valor: body.kioscoActivo ? 'true' : 'false',
          actualizado_en: ahora,
        });
    }

    if (typeof body.cartelIzqId === 'string') {
      await supabaseAdmin
        .from('configuracion_sitio')
        .upsert({
          clave: 'kiosco_cartel_izq',
          valor: body.cartelIzqId,
          actualizado_en: ahora,
        });
    }

    if (typeof body.cartelDerId === 'string') {
      await supabaseAdmin
        .from('configuracion_sitio')
        .upsert({
          clave: 'kiosco_cartel_der',
          valor: body.cartelDerId,
          actualizado_en: ahora,
        });
    }

    if (Array.isArray(body.imagenesKiosco)) {
      const limpias = body.imagenesKiosco.filter(
        (u) => typeof u === 'string' && u.startsWith('http')
      );
      await supabaseAdmin
        .from('configuracion_sitio')
        .upsert({
          clave: 'kiosco_imagenes',
          valor: JSON.stringify(limpias),
          actualizado_en: ahora,
        });
    }

    if (typeof body.incluirFachadaBase === 'boolean') {
      await supabaseAdmin
        .from('configuracion_sitio')
        .upsert({
          clave: 'kiosco_incluir_fachada',
          valor: body.incluirFachadaBase ? 'true' : 'false',
          actualizado_en: ahora,
        });
    }

    return NextResponse.json({ mensaje: 'Configuración actualizada.' }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Error al guardar configuración.' }, { status: 500 });
  }
}


