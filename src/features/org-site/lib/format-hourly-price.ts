/**
 * features/org-site/lib/format-hourly-price.ts
 *
 * Precio por hora de una cancha en renta: "$600", "$1,250" (es-MX, MXN, sin decimales).
 * El "Desde …/h" lo pone i18n en la UI. Sin precio válido devuelve null: nunca "$0".
 */

const MXN_FORMAT = new Intl.NumberFormat("es-MX", {
	style: "currency",
	currency: "MXN",
	maximumFractionDigits: 0,
});

export function formatHourlyPrice(price: number | null): string | null {
	if (price === null || !Number.isFinite(price) || price <= 0) return null;
	return MXN_FORMAT.format(price);
}
