import {
	RESET_TOKEN_COOKIE,
	RESET_TOKEN_COOKIE_MAX_AGE_S,
	RESET_TOKEN_PATTERN,
} from "../constants";

/**
 * Helpers puros de la cookie del token de recuperación (sin `@/db`).
 * Path acotado a las rutas que la necesitan: no viaja en el resto de requests.
 */

const COOKIE_PATHS = ["/reset-password", "/api/auth/reset-password"] as const;

function cookieAttributes(path: string, isProduction: boolean, maxAge: number): string[] {
	return [
		`Path=${path}`,
		"HttpOnly",
		"SameSite=Lax",
		isProduction ? "Secure" : "",
		`Max-Age=${maxAge}`,
	].filter(Boolean);
}

/** Un Set-Cookie por path (la página y el endpoint la leen). */
export function buildResetTokenCookies(token: string, isProduction: boolean): string[] {
	return COOKIE_PATHS.map((path) =>
		[
			`${RESET_TOKEN_COOKIE}=${token}`,
			...cookieAttributes(path, isProduction, RESET_TOKEN_COOKIE_MAX_AGE_S),
		].join("; "),
	);
}

export function clearResetTokenCookies(isProduction: boolean): string[] {
	return COOKIE_PATHS.map((path) =>
		[`${RESET_TOKEN_COOKIE}=`, ...cookieAttributes(path, isProduction, 0)].join("; "),
	);
}

/** true si el valor tiene forma de token (evita ir a la DB con basura). */
export function isWellFormedResetToken(value: string | null | undefined): value is string {
	return typeof value === "string" && RESET_TOKEN_PATTERN.test(value);
}

/** Lee el token de la cookie de un Request (API routes). */
export function readResetTokenCookie(request: Request): string | null {
	const cookieHeader = request.headers.get("cookie") ?? "";
	const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${RESET_TOKEN_COOKIE}=([^;]+)`));
	const value = match?.[1];
	return isWellFormedResetToken(value) ? value : null;
}
