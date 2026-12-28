/**
 * @fileoverview Endpoint seguro para subir fotografías a Supabase Storage desde el panel admin.
 * @module app/api/upload/route
 */

import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

const TIPOS_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp'];
const TAMANO_MAXIMO_BYTES = 4 * 1024 * 1024; // 4 MB

export async function POST(request) {
  try {
    const formData = await request.formData();
    const clave = formData.get('clave');
    const archivo = formData.get('archivo');

    if (clave !== process.env.ADMIN_PASSWORD) {
      return NextResponse.json({ error: 'Contraseña de administrador incorrecta.' }, { status: 401 });
    }

    if (!archivo || typeof archivo === 'string') {
      return NextResponse.json({ error: 'Selecciona una imagen válida.' }, { status: 400 });
    }

    if (!TIPOS_PERMITIDOS.includes(archivo.type)) {
      return NextResponse.json({ error: 'Solo se permiten imágenes JPG, PNG o WEBP.' }, { status: 400 });
    }

    if (archivo.size > TAMANO_MAXIMO_BYTES) {
      return NextResponse.json({ error: 'La imagen no puede pesar más de 4 MB.' }, { status: 400 });
    }

    const extension = archivo.type.split('/')[1];
    const nombreUnico = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${extension}`;
    const buffer = Buffer.from(await archivo.arrayBuffer());

    const { error: uploadError } = await supabaseAdmin.storage
      .from('sweet-cream-media')
      .upload(nombreUnico, buffer, {
        contentType: archivo.type,
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const { data: publicData } = supabaseAdmin.storage
      .from('sweet-cream-media')
      .getPublicUrl(nombreUnico);

    return NextResponse.json({ url: publicData.publicUrl }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Error al subir la fotografía.' }, { status: 500 });
  }
}
