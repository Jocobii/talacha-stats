import "server-only";

/**
 * features/password-recovery/complete-password-reset.ts
 * SOLO server (BD + sesión). Importar por ruta directa, no desde index.ts.
 */

import { consumePasswordResetToken } from "@/entities/user";
import { buildSessionCookie } from "@/shared/lib/session";
import type { ResetPasswordInput } from "./model/password-recovery-form-schema";

export type CompletePasswordResetResult =
	{ status: "ok"; sessionCookie: string } | { status: "invalid-token" };

/**
 * Cambia la contraseña e inicia sesión. consumePasswordResetToken marca
 * passwordChangedAt ANTES de firmar la nueva sesión, así que esta sesión
 * sobrevive y todas las anteriores (otros dispositivos) quedan cerradas.
 */
export async function completePasswordReset(
	token: string,
	input: ResetPasswordInput,
): Promise<CompletePasswordResetResult> {
	const user = await consumePasswordResetToken(token, input.password);
	if (!user) return { status: "invalid-token" };

	const isProduction = process.env.NODE_ENV === "production";
	return { status: "ok", sessionCookie: buildSessionCookie(user.id, isProduction) };
}
