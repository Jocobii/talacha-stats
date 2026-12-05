/**
 * shared/lib/session.ts
 * Firma y verifica tokens de sesión usando Node.js crypto (HMAC-SHA256).
 * Funciona en Server Components y API Routes (runtime Node.js).
 *
 * Formato del token (base64url):
 *   {userId}|{expiresAt}|{issuedAt}|{hmac-sha256-hex}
 *
 * `issuedAt` permite revocar sesiones: shared/lib/auth.ts rechaza tokens
 * emitidos antes de `users.password_changed_at` (recuperación de contraseña).
 * Tokens legacy sin `issuedAt` ({userId}|{expiresAt}|{hmac}) siguen siendo
 * válidos; su emisión se estima de forma conservadora (ver estimateIssuedAt).
 *
 * Requiere la variable de entorno SESSION_SECRET (mínimo 32 chars).
 */

import { createHmac, timingSafeEqual } from "crypto";

export const SESSION_COOKIE = "ts_session";
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 días — "mantener sesión iniciada"
const SESSION_DURATION_SHORT_MS = 24 * 60 * 60 * 1000; // 1 día — sin "mantener sesión iniciada"

function secret(): string {
	const s = process.env.SESSION_SECRET;
	if (!s || s.length < 32) {
		console.warn(
			"[session] SESSION_SECRET no configurado o muy corto — usando valor de desarrollo.",
		);
		return "dev-secret-talachastats-32-chars!!";
	}
	return s;
}

// ── Firma ─────────────────────────────────────────────────────────────────────

export function signSession(userId: string, durationMs: number = SESSION_DURATION_MS): string {
	const issuedAt = Date.now();
	const payload = `${userId}|${issuedAt + durationMs}|${issuedAt}`;
	const hmac = createHmac("sha256", secret()).update(payload).digest("hex");
	return Buffer.from(`${payload}|${hmac}`).toString("base64url");
}

// ── Verificación ──────────────────────────────────────────────────────────────

export type VerifiedSession = {
	userId: string;
	/** Epoch ms en que se emitió el token (estimado para tokens legacy). */
	issuedAt: number;
};

export function verifySession(token: string): VerifiedSession | null {
	try {
		const decoded = Buffer.from(token, "base64url").toString("utf8");
		// Separar desde el último pipe — el HMAC es lo último
		const lastPipe = decoded.lastIndexOf("|");
		if (lastPipe < 0) return null;

		const hmac = decoded.slice(lastPipe + 1);
		const payload = decoded.slice(0, lastPipe);
		if (!isValidSignature(payload, hmac)) return null;

		return parsePayload(payload);
	} catch {
		// Token malformado (base64 inválido, etc.) = sin sesión. No hay nada que reportar.
		return null;
	}
}

function isValidSignature(payload: string, hmac: string): boolean {
	const expected = createHmac("sha256", secret()).update(payload).digest("hex");
	// Ambos son strings hex de 64 chars — timing-safe compare
	if (hmac.length !== expected.length) return false;
	return timingSafeEqual(Buffer.from(hmac), Buffer.from(expected));
}

/** Payload: userId|expiresAt[|issuedAt]. */
function parsePayload(payload: string): VerifiedSession | null {
	const [userId, rawExp, rawIssuedAt] = payload.split("|");
	const exp = parseInt(rawExp ?? "", 10);
	if (!userId || isNaN(exp) || Date.now() > exp) return null;

	const issuedAt = rawIssuedAt ? parseInt(rawIssuedAt, 10) : estimateIssuedAt(exp);
	if (isNaN(issuedAt)) return null;

	return { userId, issuedAt };
}

/**
 * Tokens legacy no traen issuedAt. Se asume la duración más larga posible, lo
 * que da una emisión igual o ANTERIOR a la real: ante un cambio de contraseña
 * la sesión legacy se revoca de más, nunca de menos.
 */
function estimateIssuedAt(exp: number): number {
	return exp - SESSION_DURATION_MS;
}

/** true si la sesión se emitió antes del último cambio de contraseña. */
export function isSessionRevoked(issuedAt: number, passwordChangedAt: Date | null): boolean {
	if (!passwordChangedAt) return false;
	return issuedAt < passwordChangedAt.getTime();
}

// ── Cookie helpers ────────────────────────────────────────────────────────────

/**
 * Construye el header Set-Cookie de la sesión.
 * `remember=true` (default): token y cookie duran 7 días — "mantener sesión iniciada".
 * `remember=false`: token dura 1 día y la cookie no lleva Max-Age (cookie de sesión,
 * se borra al cerrar el navegador) — usado cuando el usuario destilda esa opción en /login.
 */
export function buildSessionCookie(
	userId: string,
	isProduction: boolean,
	remember: boolean = true,
): string {
	const durationMs = remember ? SESSION_DURATION_MS : SESSION_DURATION_SHORT_MS;
	const token = signSession(userId, durationMs);
	return [
		`${SESSION_COOKIE}=${token}`,
		"Path=/",
		"HttpOnly",
		"SameSite=Lax",
		isProduction ? "Secure" : "",
		remember ? `Max-Age=${7 * 24 * 60 * 60}` : "",
	]
		.filter(Boolean)
		.join("; ");
}

export function clearSessionCookie(isProduction: boolean): string {
	return [
		`${SESSION_COOKIE}=`,
		"Path=/",
		"HttpOnly",
		"SameSite=Lax",
		isProduction ? "Secure" : "",
		"Max-Age=0",
	]
		.filter(Boolean)
		.join("; ");
}

/** Lee el valor de la cookie ts_session de los headers de un Request. */
export function getSessionToken(request: Request): string | null {
	const cookieHeader = request.headers.get("cookie") ?? "";
	const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${SESSION_COOKIE}=([^;]+)`));
	return match?.[1] ?? null;
}
