import { SUPPORT_RATE_LIMIT } from "../constants";

/**
 * Rate limit best-effort en memoria: N envíos por usuario por ventana.
 *
 * Limitación conocida: el Map vive por instancia del servidor. En serverless
 * cada instancia tiene su propio contador, así que el límite real puede ser
 * mayor. Es suficiente para frenar spam accidental de un usuario autenticado;
 * si algún día hace falta un límite estricto, moverlo a la BD o a un KV.
 */

type RateLimitResult = { allowed: true } | { allowed: false; retryAfterMs: number };

type LimiterConfig = { maxRequests: number; windowMs: number };

export function createRateLimiter(config: LimiterConfig) {
	const hits = new Map<string, number[]>();

	return function check(key: string, now: number = Date.now()): RateLimitResult {
		const windowStart = now - config.windowMs;
		const recent = (hits.get(key) ?? []).filter((t) => t > windowStart);

		if (recent.length >= config.maxRequests) {
			hits.set(key, recent);
			return { allowed: false, retryAfterMs: recent[0] + config.windowMs - now };
		}

		hits.set(key, [...recent, now]);
		return { allowed: true };
	};
}

/** Instancia única del módulo para el endpoint de soporte. */
export const checkSupportRateLimit = createRateLimiter(SUPPORT_RATE_LIMIT);
