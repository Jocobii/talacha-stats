/**
 * shared/lib/phone.ts
 *
 * Teléfonos mexicanos. Se guardan SIEMPRE como "52" + 10 dígitos (sin "+",
 * sin espacios): es el formato que pide wa.me y evita duplicados por escritura.
 * Solo México en v1; números de otro país se rechazan (null).
 */

const COUNTRY_CODE = "52";
const NATIONAL_LENGTH = 10;

/** "664 123 4567", "+52 664 123 4567", "+52 1 664 123 4567" → "526641234567". null si no es válido. */
export function normalizeMxPhone(raw: string): string | null {
	const digits = raw.replace(/\D/g, "");
	const national = toNationalDigits(digits);
	if (!national || !/^[1-9]\d{9}$/.test(national)) return null;
	return `${COUNTRY_CODE}${national}`;
}

function toNationalDigits(digits: string): string | null {
	if (digits.length === NATIONAL_LENGTH) return digits;
	if (digits.length === 12 && digits.startsWith(COUNTRY_CODE)) return digits.slice(2);
	// Prefijo móvil antiguo: +52 1 …
	if (digits.length === 13 && digits.startsWith(`${COUNTRY_CODE}1`)) return digits.slice(3);
	return null;
}

/** "526641234567" → "664 123 4567" (para mostrar en el formulario). Si no es nuestro formato, lo devuelve igual. */
export function formatMxPhoneNational(stored: string): string {
	if (!/^52\d{10}$/.test(stored)) return stored;
	const national = stored.slice(2);
	return `${national.slice(0, 3)} ${national.slice(3, 6)} ${national.slice(6)}`;
}
