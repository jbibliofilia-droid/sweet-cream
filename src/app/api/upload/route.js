/**
 * @fileoverview Endpoint de nivel bancario para subir fotografías a Supabase Storage (Cookie HttpOnly + Magic Bytes).
 * @module app/api/upload/route
 */

import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { autorizarPeticionAdmin } from '@/lib/seguridadAdmin';

const TIPOS_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp'];
const TAMANO_MAXIMO_BYTES = 4 * 1024 * 1024; // 4 MB

/**
 * Verifica los primeros bytes reales del archivo para confirmar que sea una imagen auténtica
 * y no un archivo ejecutable o script renombrado.
 */
function esImagenReal(buffer, mimeType) {
  if (!buffer || buffer.length < 12) return false;

  // JPEG: FF D8 FF
  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }

  // WEBP: "RIFF" (0..3) y "WEBP" (8..11)
  if (mimeType === 'image/webp') {
    const riff = buffer.toString('ascii', 0, 4) === 'RIFF';
    const webp = buffer.toString('ascii', 8, 12) === 'WEBP';
    return riff && webp;
  }

  return false;
}

export async function POST(request) {
  try {
    const formData = await request.formData();
    const clave = formData.get('clave');
    const archivo = formData.get('archivo');

    if (!autorizarPeticionAdmin(request, typeof clave === 'string' ? clave : '')) {
      return NextResponse.json({ error: 'No autorizado.' }, { status: 401 });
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

    const buffer = Buffer.from(await archivo.arrayBuffer());

    // Inspección profunda del contenido binario del archivo
    if (!esImagenReal(buffer, archivo.type)) {
      return NextResponse.json(
        { error: 'El archivo está corrupto o no corresponde a una imagen auténtica.' },
        { status: 400 }
      );
    }

    const extension = archivo.type.split('/')[1];
    const nombreUnico = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${extension}`;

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
