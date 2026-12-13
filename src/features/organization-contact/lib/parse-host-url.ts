/**
 * Valida un link https cuyo host debe estar en una lista permitida
 * (el dominio exacto o un subdominio: "m.facebook.com" cuenta para "facebook.com").
 * Devuelve la URL normalizada o null.
 */
export function parseHostUrl(raw: string, allowedHosts: readonly string[]): string | null {
	let url: URL;
	try {
		url = new URL(raw);
	} catch {
		return null;
	}
	if (url.protocol !== "https:") return null;
	const host = url.hostname.toLowerCase();
	const allowed = allowedHosts.some((domain) => host === domain || host.endsWith(`.${domain}`));
	return allowed ? url.toString() : null;
}
