/**
 * Armado del body de crear/editar cancha desde el formulario del admin.
 * Puro y testeable: el modal solo lo llama. Los campos de la renta pública (F5) viajan
 * únicamente si el servidor dijo que la org tiene el módulo (`includeRental`); la API
 * vuelve a decidirlo — esto solo evita mandar de más.
 */

import type { FormState } from "./VenueFormFields";

export const PRICE_PER_HOUR_LIMITS = { min: 1, max: 99999 } as const;

/** "" → null (sin precio) · entero válido → número · cualquier otra cosa → undefined (inválido). */
export function parsePricePerHour(raw: string): number | null | undefined {
	const text = raw.trim();
	if (text === "") return null;
	if (!/^\d+$/.test(text)) return undefined;
	const value = Number(text);
	const { min, max } = PRICE_PER_HOUR_LIMITS;
	return value >= min && value <= max ? value : undefined;
}

type BodyOptions = { organizationId?: string; includeRental: boolean };

export function buildVenueBody(form: FormState, { organizationId, includeRental }: BodyOptions) {
	return {
		name: form.name.trim(),
		address: form.address.trim() || undefined,
		city: form.city.trim() || undefined,
		capacity: form.capacity,
		color: form.color,
		notes: form.notes.trim() || undefined,
		...(organizationId ? { organizationId } : {}),
		...(includeRental && {
			isRentable: form.isRentable,
			pricePerHour: parsePricePerHour(form.pricePerHour) ?? null,
			amenities: form.amenities,
		}),
	};
}
