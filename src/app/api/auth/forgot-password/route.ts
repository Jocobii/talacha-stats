/**
 * POST /api/auth/forgot-password
 * Body: { email }
 *
 * Manda el enlace de recuperación si la cuenta existe y está activa.
 * Respuesta SIEMPRE igual (exista o no la cuenta) para no enumerar correos.
 */
import { apiError, apiSuccess } from "@/types";
import type { PasswordResetRequestedResponse } from "@/entities/user";
import { ForgotPasswordSchema } from "@/features/password-recovery";
import { requestPasswordReset } from "@/features/password-recovery/request-password-reset";

export async function POST(request: Request) {
	const body = await request.json().catch(() => ({}));
	const parsed = ForgotPasswordSchema.safeParse(body);
	if (!parsed.success) {
		return apiError(parsed.error.issues[0]?.message ?? "Correo inválido", 400);
	}

	await requestPasswordReset(parsed.data.email);
	return apiSuccess<PasswordResetRequestedResponse>({ email: parsed.data.email });
}
