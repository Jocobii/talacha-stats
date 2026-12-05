import "server-only";

/**
 * features/password-recovery/request-password-reset.ts
 *
 * SOLO server — toca la BD (entities/user) y Resend. No se re-exporta desde
 * index.ts (split barrel); el route lo importa por ruta directa.
 */

import { issuePasswordResetToken, type UserPublic } from "@/entities/user";
import { sendEmail } from "@/shared/lib/email";
import { passwordResetEmailHtml } from "@/shared/lib/email-templates";
import { RESET_LINK_EXPIRES_LABEL } from "./constants";
import { buildResetLinkUrl } from "./lib/build-reset-link-url";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";

/**
 * Genera el token y manda el correo. No informa si la cuenta existe: cuenta
 * inexistente, inactiva o en cooldown terminan igual que un envío exitoso,
 * para que /forgot-password no sirva para adivinar qué correos están registrados.
 */
export async function requestPasswordReset(email: string): Promise<void> {
	const result = await issuePasswordResetToken(email);
	if (result.status !== "ok") return;
	await sendResetEmail(result.user, result.token);
}

async function sendResetEmail(user: UserPublic, token: string): Promise<void> {
	try {
		await sendEmail({
			to: user.email,
			subject: "Restablece tu contraseña de TalachaStats",
			html: passwordResetEmailHtml({
				name: user.name,
				resetUrl: buildResetLinkUrl(BASE_URL, token),
				expiresInLabel: RESET_LINK_EXPIRES_LABEL,
			}),
			sender: "security",
		});
	} catch (err) {
		// Se registra pero no se expone: un 5xx solo para cuentas existentes las delataría.
		// El usuario puede reenviar tras el cooldown.
		console.error("[forgot-password] Error enviando correo de recuperacion:", err);
	}
}
