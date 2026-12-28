/**
 * @fileoverview Endpoint API conectado a Supabase para leer y publicar reseñas permanentes.
 * @module app/api/resenas/route
 */

import { NextResponse } from 'next/server';
import { sanitizarTexto } from '@/lib/seguridad';
import { supabaseAdmin } from '@/lib/supabase';

const registroSolicitudes = new Map();

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin
      .from('resenas')
      .select('id, autor, calificacion, comentario, creado_en')
      .eq('aprobada', true)
      .order('creado_en', { ascending: false })
      .limit(20);

    if (error) {
      console.error('ERROR SUPABASE GET:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const formateadas = (data || []).map((rev) => ({
      id: rev.id,
      autor: rev.autor,
      calificacion: rev.calificacion,
      comentario: rev.comentario,
      fecha: rev.creado_en ? rev.creado_en.split('T')[0] : '',
    }));

    return NextResponse.json({ resenas: formateadas }, { status: 200 });
  } catch (err) {
    console.error('EXCEPCION GET:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}


export async function POST(request) {
  try {
    const ip = request.headers.get('x-forwarded-for') || 'cliente-local';
    const ahora = Date.now();
    const ultimoEnvio = registroSolicitudes.get(ip) || 0;

    if (ahora - ultimoEnvio < 30000) {
      return NextResponse.json(
        { error: 'Por favor espera 30 segundos antes de publicar otro comentario.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const autorLimpio = sanitizarTexto(body.autor, 40);
    const comentarioLimpio = sanitizarTexto(body.comentario, 280);
    const calificacion = Number(body.calificacion);

    if (!autorLimpio || autorLimpio.length < 2) {
      return NextResponse.json({ error: 'Ingresa un nombre válido (mínimo 2 caracteres).' }, { status: 400 });
    }

    if (!comentarioLimpio || comentarioLimpio.length < 5) {
      return NextResponse.json({ error: 'El comentario debe tener al menos 5 caracteres.' }, { status: 400 });
    }

    if (!Number.isInteger(calificacion) || calificacion < 1 || calificacion > 5) {
      return NextResponse.json({ error: 'La calificación debe ser entre 1 y 5 estrellas.' }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from('resenas')
      .insert([{ autor: autorLimpio, calificacion, comentario: comentarioLimpio }])
      .select('id, autor, calificacion, comentario, creado_en')
      .single();

    if (error) throw error;

    registroSolicitudes.set(ip, ahora);

    return NextResponse.json(
      {
        mensaje: '¡Gracias por tu comentario! Ya quedó guardado.',
        resena: {
          id: data.id,
          autor: data.autor,
          calificacion: data.calificacion,
          comentario: data.comentario,
          fecha: data.creado_en.split('T')[0],
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: 'Error guardando tu reseña.' }, { status: 500 });
  }
}
