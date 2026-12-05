/**
 * features/password-recovery — recuperación de contraseña del panel admin.
 *
 * NOTA (split barrel): request-password-reset.ts y complete-password-reset.ts
 * tocan BD/Resend/sesión (server-only) y NO se re-exportan aquí. Los routes
 * los importan por ruta directa.
 */
export { RecoveryShell } from "./ui/RecoveryShell";
export { ForgotPasswordFlow } from "./ui/ForgotPasswordFlow";
export { ResetPasswordForm } from "./ui/ResetPasswordForm";
export { ResetLinkExpired } from "./ui/ResetLinkExpired";

export {
	ForgotPasswordSchema,
	ResetPasswordSchema,
	ResetPasswordFormSchema,
} from "./model/password-recovery-form-schema";
export type {
	ForgotPasswordInput,
	ResetPasswordInput,
	ResetPasswordFormValues,
} from "./model/password-recovery-form-schema";

export {
	buildResetTokenCookies,
	clearResetTokenCookies,
	isWellFormedResetToken,
	readResetTokenCookie,
} from "./lib/reset-token-cookie";

export {
	AFTER_RESET_REDIRECT,
	FORGOT_PASSWORD_PATH,
	INVALID_RESET_LINK_MESSAGE,
	RESET_PASSWORD_PATH,
	RESET_TOKEN_COOKIE,
} from "./constants";
