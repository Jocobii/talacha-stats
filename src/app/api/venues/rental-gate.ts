/**
 * Compuerta de la renta pública de canchas (F5, addon `site.venue_rentals`).
 * Vive en app/ porque combina features distintas (entitlements + venue-management) y una
 * feature no puede importar a otra (AGENTS.md §1). Se llama DESPUÉS de comprobar la sesión
 * y el permiso sobre la org: puede = entitlement(org) ∧ permission(user).
 *
 * Crear o editar una cancha sin campos de renta no pide el módulo (es `core.venues`).
 */

import { requireFeature } from "@/features/entitlements";
import { hasRentalFields } from "@/features/venue-management/lib/build-rental-patch";
import { apiError, type UpdateVenueInput } from "@/types";

export const VENUE_RENTALS_FEATURE = "site.venue_rentals" as const;

/** null = autorizado. Cualquier Response = rechazo listo para devolver. */
export async function rejectRentalWrite(
	organizationId: string,
	input: UpdateVenueInput,
): Promise<Response | null> {
	if (!hasRentalFields(input)) return null;
	const gate = await requireFeature(organizationId, VENUE_RENTALS_FEATURE);
	if (gate.ok) return null;
	return apiError(gate.message, 403, { code: gate.code });
}
