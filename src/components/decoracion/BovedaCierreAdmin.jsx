/**
 * @fileoverview Núcleo de seguridad bancaria: Tokens HMAC-SHA256, comparación en tiempo constante y Rate Limiting.
 * @module lib/seguridadAdmin
 */

import crypto from 'crypto';

const intentosFallidos = new Map();
const MAX_INTENTOS = 10;
const TIEMPO_BLOQUEO_MS = 10 * 60 * 1000; // 10 minutos
const DURACION_SESION_MS = 4 * 60 * 60 * 1000; // 4 horas

export function obtenerIpCliente(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') || 'ip-desconocida';
}

export function verificarBloqueoIp(ip) {
  const registro = intentosFallidos.get(ip);
  if (!registro) return { bloqueado: false };

  if (registro.bloqueadoHasta && Date.now() < registro.bloqueadoHasta) {
    const minutosRestantes = Math.ceil((registro.bloqueadoHasta - Date.now()) / 60000);
    return { bloqueado: true, minutosRestantes };
  }

  if (registro.bloqueadoHasta && Date.now() >= registro.bloqueadoHasta) {
    intentosFallidos.delete(ip);
  }

  return { bloqueado: false };
}

export function registrarFalloIp(ip) {
  const registro = intentosFallidos.get(ip) || { conteo: 0, bloqueadoHasta: null };
  registro.conteo += 1;

  if (registro.conteo >= MAX_INTENTOS) {
    registro.bloqueadoHasta = Date.now() + TIEMPO_BLOQUEO_MS;
  }

  intentosFallidos.set(ip, registro);
  return registro.conteo;
}

export function limpiarFallosIp(ip) {
  intentosFallidos.delete(ip);
}

/**
 * Compara dos textos en tiempo constante normalizando Unicode (tildes, ñ, símbolos).
 */
export function comparacionSegura(textoA, textoB) {
  if (typeof textoA !== 'string' || typeof textoB !== 'string') return false;
  const bufA = Buffer.from(textoA.normalize('NFC'), 'utf8');
  const bufB = Buffer.from(textoB.normalize('NFC'), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function firmarTokenSesion() {
  const secreto = (process.env.ADMIN_PASSWORD || '').trim();
  const expiracion = Date.now() + DURACION_SESION_MS;
  const carga = `sc_vault_auth:${expiracion}`;
  const firma = crypto.createHmac('sha256', secreto).update(carga).digest('hex');
  return `${expiracion}.${firma}`;
}

export function verificarTokenSesion(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return false;
  const secreto = (process.env.ADMIN_PASSWORD || '').trim();
  if (!secreto) return false;

  const [expiracionStr, firmaRecibida] = token.split('.');
  const expiracion = Number(expiracionStr);

  if (Number.isNaN(expiracion) || Date.now() > expiracion) return false;

  const carga = `sc_vault_auth:${expiracion}`;
  const firmaEsperada = crypto.createHmac('sha256', secreto).update(carga).digest('hex');

  return comparacionSegura(firmaRecibida, firmaEsperada);
}

export function autorizarPeticionAdmin(request, claveCuerpo = '') {
  const cookieToken = request.cookies?.get('sc_vault_session')?.value;
  if (verificarTokenSesion(cookieToken)) return true;

  const claveOficial = (process.env.ADMIN_PASSWORD || '').trim();
  if (claveOficial && comparacionSegura((claveCuerpo || '').trim(), claveOficial)) {
    return true;
  }

  return false;
}
