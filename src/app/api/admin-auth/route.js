/**
 * @fileoverview Endpoint seguro de triple verificación con pausa anti-bots de 1.5s.
 * @module app/api/admin-auth/route
 */

import { NextResponse } from 'next/server';

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function POST(request) {
  try {
    const body = await request.json();
    const etapa = body.etapa || 'credenciales';

    const correoOficial = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const claveOficial = (process.env.ADMIN_PASSWORD || '').trim();
    const palabraOficial = (process.env.ADMIN_SECRET_WORD || '').trim().toLowerCase();

    if (!correoOficial || !claveOficial || !palabraOficial) {
      return NextResponse.json({ error: 'Configuración incompleta.' }, { status: 500 });
    }

    if (etapa === 'credenciales') {
      const correoIngresado = (body.correo || '').trim().toLowerCase();
      const claveIngresada = (body.clave || '').trim();

      if (correoIngresado !== correoOficial || claveIngresada !== claveOficial) {
        await esperar(1500); // Freno anti-bots en intentos fallidos
        return NextResponse.json(
          { error: 'Correo o contraseña de administrador incorrectos.' },
          { status: 401 }
        );
      }

      return NextResponse.json({ paso1Ok: true }, { status: 200 });
    }

    if (etapa === 'palabra') {
      const palabraIngresada = (body.palabra || '').trim().toLowerCase();

      if (palabraIngresada !== palabraOficial) {
        await esperar(1500); // Freno anti-bots en intentos fallidos
        return NextResponse.json({ autorizado: false }, { status: 401 });
      }

      return NextResponse.json({ autorizado: true }, { status: 200 });
    }

    return NextResponse.json({ error: 'Etapa inválida.' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Error al verificar seguridad.' }, { status: 500 });
  }
}
