/**
 * features/password-recovery/constants.ts
 * Recuperación de contraseña del panel admin.
 */

export const FORGOT_PASSWORD_API_URL = "/api/auth/forgot-password";
export const RESET_PASSWORD_API_URL = "/api/auth/reset-password";

export const FORGOT_PASSWORD_PATH = "/forgot-password";
export const RESET_PASSWORD_PATH = "/reset-password";
export const LOGIN_PATH = "/login";
export const AFTER_RESET_REDIRECT = "/admin";

/**
 * Cookie httpOnly que guarda el token entre el clic del correo y el submit.
 * Así el token nunca queda en la URL de la página (historial, analytics, Referer).
 */
export const RESET_TOKEN_COOKIE = "ts_pwreset";
/** Vida de la cookie: suficiente para escribir la contraseña; el token trae su propia expiración. */
export const RESET_TOKEN_COOKIE_MAX_AGE_S = 30 * 60;

/** Debe calzar con PASSWORD_RESET_TOKEN_TTL_MS de entities/user/queries.ts. */
export const RESET_LINK_EXPIRES_LABEL = "1 hora";
/** Debe calzar con RESEND_COOLDOWN_MS de entities/user/queries.ts. */
export const RESEND_COOLDOWN_SECONDS = 45;

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

/** randomBytes(32).toString("hex") */
export const RESET_TOKEN_PATTERN = /^[a-f0-9]{64}$/;

export const INVALID_RESET_LINK_MESSAGE =
	"El enlace ya no es válido o expiró. Pide uno nuevo para continuar.";
