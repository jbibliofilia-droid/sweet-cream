/**
 * @fileoverview Núcleo de seguridad bancaria: Tokens HMAC-SHA256, comparación en tiempo constante y Rate Limiting.
 * @module lib/seguridadAdmin
 */

import crypto from 'crypto';

// Registro en memoria de intentos fallidos por IP
const intentosFallidos = new Map();
const MAX_INTENTOS = 5;
const TIEMPO_BLOQUEO_MS = 15 * 60 * 1000; // 15 minutos
const DURACION_SESION_MS = 4 * 60 * 60 * 1000; // 4 horas

/**
 * Obtiene la huella de red del cliente (IP).
 */
export function obtenerIpCliente(request) {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') || 'ip-desconocida';
}

/**
 * Verifica si una IP está bloqueada por fuerza bruta.
 */
export function verificarBloqueoIp(ip) {
  const registro = intentosFallidos.get(ip);
  if (!registro) return { bloqueado: false };

  if (registro.bloqueadoHasta && Date.now() < registro.bloqueadoHasta) {
    const minutosRestantes = Math.ceil((registro.bloqueadoHasta - Date.now()) / 60000);
    return { bloqueado: true, minutosRestantes };
  }

  // Si ya expiró el castigo, limpiar registro
  if (registro.bloqueadoHasta && Date.now() >= registro.bloqueadoHasta) {
    intentosFallidos.delete(ip);
  }

  return { bloqueado: false };
}

/**
 * Registra un intento fallido y aplica bloqueo tras MAX_INTENTOS.
 */
export function registrarFalloIp(ip) {
  const registro = intentosFallidos.get(ip) || { conteo: 0, bloqueadoHasta: null };
  registro.conteo += 1;

  if (registro.conteo >= MAX_INTENTOS) {
    registro.bloqueadoHasta = Date.now() + TIEMPO_BLOQUEO_MS;
  }

  intentosFallidos.set(ip, registro);
  return registro.conteo;
}

/**
 * Limpia el historial de fallos cuando el administrador entra legítimamente.
 */
export function limpiarFallosIp(ip) {
  intentosFallos.delete(ip);
}

/**
 * Compara dos textos en tiempo constante (inmune a ataques de medición de tiempo).
 */
export function comparacionSegura(textoA, textoB) {
  if (typeof textoA !== 'string' || typeof textoB !== 'string') return false;
  const bufA = Buffer.from(textoA);
  const bufB = Buffer.from(textoB);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Genera un token de sesión firmado criptográficamente con expiración.
 */
export function firmarTokenSesion() {
  const secreto = process.env.ADMIN_PASSWORD || '';
  const expiracion = Date.now() + DURACION_SESION_MS;
  const carga = `sc_vault_auth:${expiracion}`;
  const firma = crypto.createHmac('sha256', secreto).update(carga).digest('hex');
  return `${expiracion}.${firma}`;
}

/**
 * Verifica que el token de la cookie sea auténtico y no haya expirado.
 */
export function verificarTokenSesion(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return false;
  const secreto = process.env.ADMIN_PASSWORD || '';
  if (!secreto) return false;

  const [expiracionStr, firmaRecibida] = token.split('.');
  const expiracion = Number(expiracionStr);

  if (Number.isNaN(expiracion) || Date.now() > expiracion) return false;

  const carga = `sc_vault_auth:${expiracion}`;
  const firmaEsperada = crypto.createHmac('sha256', secreto).update(carga).digest('hex');

  return comparacionSegura(firmaRecibida, firmaEsperada);
}

/**
 * Guardia universal para proteger cualquier endpoint (/api/sabores, /api/productos, etc.).
 * Acepta la Cookie HttpOnly o la clave maestra en caso de llamadas internas.
 */
export function autorizarPeticionAdmin(request, claveCuerpo = '') {
  const cookieToken = request.cookies?.get('sc_vault_session')?.value;
  if (verificarTokenSesion(cookieToken)) return true;

  const claveOficial = (process.env.ADMIN_PASSWORD || '').trim();
  if (claveOficial && comparacionSegura((claveCuerpo || '').trim(), claveOficial)) {
    return true;
  }

  return false;
}
