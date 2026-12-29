/**
 * @fileoverview Endpoint de autenticación bancaria con Cookie HttpOnly, Rate Limiting y defensa profunda.
 * @module app/api/admin-auth/route
 */

import { NextResponse } from 'next/server';
import {
  obtenerIpCliente,
  verificarBloqueoIp,
  registrarFalloIp,
  limpiarFallosIp,
  comparacionSegura,
  firmarTokenSesion,
  verificarTokenSesion,
} from '@/lib/seguridadAdmin';

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const MENSAJE_CRYO =
  '❄️ SURPRISE! CRYO-MODE ACTIVATED. One more try and I\'ll freeze your browser harder than the six pounds of steel hanging between my legs. 🧱';

// Verifica si la sesión sigue vigente mediante Cookie HttpOnly
export async function GET(request) {
  const token = request.cookies.get('sc_vault_session')?.value;
  const autenticado = verificarTokenSesion(token);
  return NextResponse.json({ autenticado }, { status: autenticado ? 200 : 401 });
}

// Cierra sesión destruyendo la Cookie HttpOnly en el servidor
export async function DELETE() {
  const response = NextResponse.json({ cerrado: true }, { status: 200 });
  response.cookies.set('sc_vault_session', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 0,
  });
  return response;
}

export async function POST(request) {
  const ip = obtenerIpCliente(request);

  // 1. Verificar si la IP ya está congelada por fuerza bruta
  const estadoIp = verificarBloqueoIp(ip);
  if (estadoIp.bloqueado) {
    return NextResponse.json(
      {
        error: `Acceso bloqueado temporalmente por seguridad. Intenta en ${estadoIp.minutosRestantes} min.`,
        cryo_alert: MENSAJE_CRYO,
      },
      {
        status: 429,
        headers: { 'X-Cryo-Defense': MENSAJE_CRYO },
      }
    );
  }

  try {
    const body = await request.json();
    const etapa = body.etapa || 'credenciales';

    const correoOficial = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const claveOficial = (process.env.ADMIN_PASSWORD || '').trim();
    const palabraOficial = (process.env.ADMIN_SECRET_WORD || '').trim().toLowerCase();

    if (!correoOficial || !claveOficial || !palabraOficial) {
      return NextResponse.json({ error: 'Configuración incompleta.' }, { status: 500 });
    }

    // 2. Detección de manipulación de payload (campos inyectados por atacante)
    const clavesPermitidas = ['etapa', 'correo', 'clave', 'palabra'];
    const intentoManipulacion = Object.keys(body).some((k) => !clavesPermitidas.includes(k));

    if (intentoManipulacion) {
      registrarFalloIp(ip);
      await esperar(1500);
      return NextResponse.json(
        { error: 'Acceso denegado.', cryo_alert: MENSAJE_CRYO },
        {
          status: 403,
          headers: { 'X-Cryo-Defense': MENSAJE_CRYO },
        }
      );
    }

    // 3. Etapa 1: Verificación de credenciales en tiempo constante
    if (etapa === 'credenciales') {
      const correoIngresado = (body.correo || '').trim().toLowerCase();
      const claveIngresada = (body.clave || '').trim();

      const correoOk = comparacionSegura(correoIngresado, correoOficial);
      const claveOk = comparacionSegura(claveIngresada, claveOficial);

      if (!correoOk || !claveOk) {
        registrarFalloIp(ip);
        await esperar(1500);
        return NextResponse.json(
          { error: 'Correo o contraseña de administrador incorrectos.' },
          { status: 401 }
        );
      }

      return NextResponse.json({ paso1Ok: true }, { status: 200 });
    }

    // 4. Etapa 2 (Profunda): Palabra secreta de la bóveda
    if (etapa === 'palabra') {
      const palabraIngresada = (body.palabra || '').trim().toLowerCase();
      const palabraOk = comparacionSegura(palabraIngresada, palabraOficial);

      if (!palabraOk) {
        registrarFalloIp(ip);
        await esperar(1500);
        return NextResponse.json(
          { autorizado: false, cryo_alert: MENSAJE_CRYO },
          {
            status: 403,
            headers: { 'X-Cryo-Defense': MENSAJE_CRYO },
          }
        );
      }

      // Éxito total: limpiar fallos, firmar token y emitir Cookie HttpOnly
      limpiarFallosIp(ip);
      const tokenSesion = firmarTokenSesion();

      const response = NextResponse.json({ autorizado: true }, { status: 200 });
      response.cookies.set('sc_vault_session', tokenSesion, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/',
        maxAge: 60 * 60 * 4, // 4 horas de validez
      });

      return response;
    }

    registrarFalloIp(ip);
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
