/**
 * @fileoverview Endpoint seguro para enviar por correo el resumen de ventas diarias del local.
 * @module app/api/pedidos/reporte/route
 */

import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(request) {
  try {
    const body = await request.json();

    if ((body.clave || '').trim() !== (process.env.ADMIN_PASSWORD || '').trim()) {
      return NextResponse.json({ error: 'Contraseña de administrador incorrecta.' }, { status: 401 });
    }

    const apiKey = process.env.RESEND_API_KEY;
    const correoDestino = process.env.EMAIL_ADMIN_SWEETCREAM;

    if (!apiKey || !correoDestino) {
      return NextResponse.json(
        { error: 'Configura RESEND_API_KEY y EMAIL_ADMIN_SWEETCREAM en .env.local.' },
        { status: 500 }
      );
    }

    const hoyChile = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Santiago' });

    const { data: pedidos, error } = await supabaseAdmin
      .from('pedidos')
      .select('*')
      .order('creado_en', { ascending: false });

    if (error) throw error;

    const pedidosHoy = (pedidos || []).filter((p) => {
      const fechaPedido = new Date(p.creado_en).toLocaleDateString('en-CA', {
        timeZone: 'America/Santiago',
      });
      return fechaPedido === hoyChile;
    });

    const totalPagado = pedidosHoy
      .filter((p) => p.estado_pago === 'Pagado')
      .reduce((acc, p) => acc + p.total, 0);

    const totalPendiente = pedidosHoy
      .filter((p) => p.estado_pago === 'Por Pagar')
      .reduce((acc, p) => acc + p.total, 0);

    const filasHtml =
      pedidosHoy.length === 0
        ? '<p>No se registraron pedidos hoy.</p>'
        : pedidosHoy
            .map(
              (p) => `
              <li style="margin-bottom:10px; padding-bottom:8px; border-bottom:1px solid #eee;">
                <strong>[${p.orden_id}] ${p.cliente}</strong> (${p.estado_pago}) — 
                <strong style="color:#FF4D79;">$${p.total.toLocaleString('es-CL')}</strong><br/>
                <span style="font-size:13px; color:#555;">Sabor: ${p.sabor} | ${p.detalle} (${p.metodo_pago})</span>
              </li>`
            )
            .join('');

    const htmlCorreo = `
      <div style="font-family:sans-serif; max-width:600px; margin:auto; color:#2D232E;">
        <h2 style="color:#FF4D79;">🍦 Cierre de Caja Diario — Sweet Cream Concepción</h2>
        <p>Resumen de ventas correspondiente al <strong>${hoyChile}</strong>:</p>
        <div style="background:#FFF9F2; padding:16px; border-radius:12px; margin:16px 0;">
          <p style="margin:4px 0; font-size:16px;">✅ <strong>Total Pagado:</strong> $${totalPagado.toLocaleString('es-CL')}</p>
          <p style="margin:4px 0; font-size:16px;">⏳ <strong>Pendiente de Cobro:</strong> $${totalPendiente.toLocaleString('es-CL')}</p>
          <p style="margin:4px 0; font-size:14px; color:#555;">📦 <strong>Cantidad de pedidos hoy:</strong> ${pedidosHoy.length}</p>
        </div>
        <h3>Detalle de Productos Vendidos Hoy:</h3>
        <ul style="padding-left:18px;">${filasHtml}</ul>
      </div>
    `;

    const endpointResend = ['https://api', 'resend', 'com/emails'].join('.');

    const resEmail = await fetch(endpointResend, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Sweet Cream Caja <onboarding@resend.dev>',
        to: [correoDestino],
        subject: `🍦 Cierre Diario Sweet Cream (${hoyChile}) - Total: $${totalPagado.toLocaleString('es-CL')}`,
        html: htmlCorreo,
      }),
    });

    if (!resEmail.ok) {
      return NextResponse.json(
        { error: 'Resend rechazó el envío. Verifica que tu correo coincida con el de tu cuenta Resend.' },
        { status: 400 }
      );
    }

    return NextResponse.json({ mensaje: `¡Reporte diario enviado a ${correoDestino}!` }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Error al generar el reporte por correo.' }, { status: 500 });
  }
}
