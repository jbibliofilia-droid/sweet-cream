/**
 * @fileoverview Carga SSR instantánea del panel admin validando Cookie HttpOnly en servidor.
 * @module app/admin/page
 */

import { cookies } from 'next/headers';
import { verificarTokenSesion } from '@/lib/seguridadAdmin';
import { supabaseAdmin } from '@/lib/supabase';
import PanelAdminCliente from '@/components/pagos/PanelAdminCliente';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('sc_vault_session')?.value;
  const autorizado = verificarTokenSesion(token);

  let saboresIniciales = [];
  let pedidosIniciales = [];

  if (autorizado) {
    try {
      const [{ data: saboresDb }, { data: pedidosDb }] = await Promise.all([
        supabaseAdmin
          .from('sabores_rotativos')
          .select('id, nombre, tipo, sin_azucar, color_badge')
          .eq('activo', true)
          .order('actualizado_en', { ascending: false }),
        supabaseAdmin
          .from('pedidos')
          .select('*')
          .order('creado_en', { ascending: false }),
      ]);

      saboresIniciales = (saboresDb || []).map((s) => ({
        id: s.id,
        nombre: s.nombre,
        tipo: s.tipo,
        sinAzucar: s.sin_azucar,
        colorBadge: s.color_badge,
      }));

      pedidosIniciales = pedidosDb || [];
    } catch {}
  }

  return (
    <PanelAdminCliente
      autorizadoInicial={autorizado}
      saboresIniciales={saboresIniciales}
      pedidosIniciales={pedidosIniciales}
    />
  );
}
