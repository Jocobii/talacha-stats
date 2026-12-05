import { DEFAULT_SUPPORT_EMAIL } from "../constants";

/**
 * Resuelve el correo de destino de soporte.
 *
 * Lee `process.env.SUPPORT_EMAIL` directo (igual que `shared/lib/email.ts` con
 * `EMAIL_DOMAIN`): el formato ya se valida en `shared/env.ts` al arrancar la
 * app, así que aquí solo falta decidir el fallback. Server-only — no usar
 * desde un Client Component.
 */
export function getSupportEmail(): string {
	return process.env.SUPPORT_EMAIL?.trim() || DEFAULT_SUPPORT_EMAIL;
}
