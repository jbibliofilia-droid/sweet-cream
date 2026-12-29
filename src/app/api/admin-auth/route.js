/**
 * @fileoverview Endpoint seguro de triple verificación con pausa anti-bots de 1.5s y defensa profunda.
 * @module app/api/admin-auth/route
 */

import { NextResponse } from 'next/server';

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const MENSAJE_CRYO =
  '❄️ SURPRISE! CRYO-MODE ACTIVATED. One more try and I\'ll freeze your browser harder than the six pounds of steel hanging between my legs. 🧱';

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

    // Detección de manipulación de payload (si un atacante inyecta campos falsos)
    const clavesPermitidas = ['etapa', 'correo', 'clave', 'palabra'];
    const intentoManipulacion = Object.keys(body).some((k) => !clavesPermitidas.includes(k));

    if (intentoManipulacion) {
      await esperar(1500);
      return NextResponse.json(
        { error: 'Acceso denegado.', cryo_alert: MENSAJE_CRYO },
        {
          status: 403,
          headers: { 'X-Cryo-Defense': MENSAJE_CRYO },
        }
      );
    }

    if (etapa === 'credenciales') {
      const correoIngresado = (body.correo || '').trim().toLowerCase();
      const claveIngresada = (body.clave || '').trim();

      if (correoIngresado !== correoOficial || claveIngresada !== claveOficial) {
        await esperar(1500);
        return NextResponse.json(
          { error: 'Correo o contraseña de administrador incorrectos.' },
          { status: 401 }
        );
      }

      return NextResponse.json({ paso1Ok: true }, { status: 200 });
    }

    // Nivel profundo: si llegó hasta aquí e intenta forzar la última cerradura, salta la trampa
    if (etapa === 'palabra') {
      const palabraIngresada = (body.palabra || '').trim().toLowerCase();

      if (palabraIngresada !== palabraOficial) {
        await esperar(1500);
        return NextResponse.json(
          { autorizado: false, cryo_alert: MENSAJE_CRYO },
          {
            status: 403,
            headers: { 'X-Cryo-Defense': MENSAJE_CRYO },
          }
        );
      }

      return NextResponse.json({ autorizado: true }, { status: 200 });
    }

    await esperar(1500);
    return NextResponse.json(
      { error: 'Etapa inválida.', cryo_alert: MENSAJE_CRYO },
      {
        status: 400,
        headers: { 'X-Cryo-Defense': MENSAJE_CRYO },
      }
    );
  } catch {
    return NextResponse.json({ error: 'Error al verificar seguridad.' }, { status: 500 });
  }
}
