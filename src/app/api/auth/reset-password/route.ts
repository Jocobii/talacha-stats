/**
 * Recuperación de contraseña.
 *
 * GET  /api/auth/reset-password?token=xxx
 *   Destino del enlace del correo. Valida el token, lo guarda en una cookie
 *   httpOnly y redirige a /reset-password con la URL limpia (el token nunca
 *   queda en la barra de direcciones, el historial ni en analytics).
 *
 * POST /api/auth/reset-password   Body: { password }
 *   Lee el token de la cookie, cambia la contraseña, cierra las demás sesiones
 *   e inicia sesión en este dispositivo.
 */
import { apiError, apiSuccess } from "@/types";
import { isPasswordResetTokenValid, type PasswordResetCompletedResponse } from "@/entities/user";
import {
	AFTER_RESET_REDIRECT,
	INVALID_RESET_LINK_MESSAGE,
	RESET_PASSWORD_PATH,
	ResetPasswordSchema,
	buildResetTokenCookies,
	clearResetTokenCookies,
	isWellFormedResetToken,
	readResetTokenCookie,
} from "@/features/password-recovery";
import { completePasswordReset } from "@/features/password-recovery/complete-password-reset";

const isProduction = () => process.env.NODE_ENV === "production";

function redirectTo(location: string, cookies: string[]): Response {
	const headers = new Headers({ Location: location });
	cookies.forEach((cookie) => headers.append("Set-Cookie", cookie));
	return new Response(null, { status: 302, headers });
}

export async function GET(request: Request) {
	const token = new URL(request.url).searchParams.get("token");
	const isValid = isWellFormedResetToken(token) && (await isPasswordResetTokenValid(token));
	if (!isValid) return redirectTo(RESET_PASSWORD_PATH, clearResetTokenCookies(isProduction()));

	return redirectTo(RESET_PASSWORD_PATH, buildResetTokenCookies(token, isProduction()));
}

export async function POST(request: Request) {
	const token = readResetTokenCookie(request);
	if (!token) return apiError(INVALID_RESET_LINK_MESSAGE, 400);

	const body = await request.json().catch(() => ({}));
	const parsed = ResetPasswordSchema.safeParse(body);
	if (!parsed.success) {
		return apiError(parsed.error.issues[0]?.message ?? "Contraseña inválida", 400);
	}

	const result = await completePasswordReset(token, parsed.data);
	if (result.status === "invalid-token") return apiError(INVALID_RESET_LINK_MESSAGE, 400);

	const cookies = [result.sessionCookie, ...clearResetTokenCookies(isProduction())];
	return apiSuccess<PasswordResetCompletedResponse>(
		{ redirect: AFTER_RESET_REDIRECT },
		200,
		cookies,
	);
}
