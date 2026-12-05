import type { Metadata } from "next";
import { cookies } from "next/headers";
import { isPasswordResetTokenValid } from "@/entities/user";
import {
	RESET_TOKEN_COOKIE,
	RecoveryShell,
	ResetLinkExpired,
	ResetPasswordForm,
	isWellFormedResetToken,
} from "@/features/password-recovery";

export const metadata: Metadata = {
	title: "Nueva contraseña · TalachaStats",
	robots: { index: false },
};

/**
 * Paso 2 de recuperación. Se llega aquí vía GET /api/auth/reset-password, que
 * deja el token en una cookie httpOnly (la URL de esta página nunca lo lleva).
 * Se valida antes de pintar el form para no pedir la contraseña en balde.
 */
export default async function ResetPasswordPage() {
	const token = (await cookies()).get(RESET_TOKEN_COOKIE)?.value;
	const isValid = isWellFormedResetToken(token) && (await isPasswordResetTokenValid(token));

	return <RecoveryShell>{isValid ? <ResetPasswordForm /> : <ResetLinkExpired />}</RecoveryShell>;
}
