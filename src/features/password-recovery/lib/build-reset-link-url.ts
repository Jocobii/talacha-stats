/** URL del enlace que va en el correo: pasa por el GET del API, nunca directo a la página. */
export function buildResetLinkUrl(baseUrl: string, token: string): string {
	const base = baseUrl.replace(/\/$/, "");
	return `${base}/api/auth/reset-password?token=${encodeURIComponent(token)}`;
}
