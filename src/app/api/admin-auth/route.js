/**
 * @fileoverview Endpoint de autenticación bancaria con Cookie HttpOnly, Rate Limiting y defensa profunda.
 * @module app/api/admin-auth/route
 */

import { supabaseAdmin } from '@/lib/supabase';
import { NextResponse } from 'next/server';
import {
  obtenerIpCliente,
  verificarBloqueoIp,
  registrarFalloIp,
  limpiarFallosIp,
  firmarTokenSesion,
  verificarTokenSesion,
} from '@/lib/seguridadAdmin';

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const MENSAJE_CRYO =
  '❄️ SURPRISE! CRYO-MODE ACTIVATED. One more try and I\'ll freeze your browser harder than the six pounds of steel hanging between my legs. 🧱';

export async function GET(request) {
  const token = request.cookies.get('sc_vault_session')?.value;
  const autenticado = verificarTokenSesion(token);
  return NextResponse.json({ autenticado }, { status: autenticado ? 200 : 401 });
}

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

  const estadoIp = verificarBloqueoIp(ip);
  if (estadoIp.bloqueado) {
    return NextResponse.json(
      {
        error: `Acceso bloqueado temporalmente. Intenta en ${estadoIp.minutosRestantes} min.`,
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

    if (etapa === 'credenciales') {
      const correoIngresado = (body.correo || '').trim().toLowerCase();
      const claveIngresada = (body.clave || '').trim();

      if (correoIngresado !== correoOficial || claveIngresada !== claveOficial) {
        registrarFalloIp(ip);
        await esperar(1500);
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

          limpiarFallosIp(ip);
      const tokenSesion = firmarTokenSesion();

      let pedidos = [];
      let sabores = [];
      try {
        const [{ data: pedidosDb }, { data: saboresDb }] = await Promise.all([
          supabaseAdmin.from('pedidos').select('*').order('creado_en', { ascending: false }),
          supabaseAdmin
            .from('sabores_rotativos')
            .select('id, nombre, tipo, sin_azucar, color_badge')
            .eq('activo', true)
            .order('actualizado_en', { ascending: false }),
        ]);
        pedidos = pedidosDb || [];
        sabores = (saboresDb || []).map((s) => ({
          id: s.id,
          nombre: s.nombre,
          tipo: s.tipo,
          sinAzucar: s.sin_azucar,
          colorBadge: s.color_badge,
        }));
      } catch {}

      const response = NextResponse.json({ autorizado: true, pedidos, sabores }, { status: 200 });
      response.cookies.set('sc_vault_session', tokenSesion, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 4,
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
