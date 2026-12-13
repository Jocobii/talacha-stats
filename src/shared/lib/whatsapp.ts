/**
 * shared/lib/whatsapp.ts
 *
 * Arma el link de WhatsApp (wa.me) a partir del número guardado de la org
 * (formato shared/lib/phone: "52" + 10 dígitos). El texto prellenado lo escribe
 * quien llama y NUNCA debe llevar datos del visitante (docs/ORG-SITE-SERVICIOS.md §4).
 */

const STORED_NUMBER = /^52[1-9]\d{9}$/;

/** null si el número no tiene el formato guardado (defensa: nunca armamos un link roto). */
export function buildWhatsappUrl(storedNumber: string, message: string): string | null {
	if (!STORED_NUMBER.test(storedNumber)) return null;
	const base = `https://wa.me/${storedNumber}`;
	const text = message.trim();
	return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
