import type { EntitlementSet } from "@/shared/entitlements";
import type { OrgSiteFeatures } from "../types";

/**
 * Única función que decide qué módulos ve el público (flags del sitio).
 *
 * Fase A': su firma crecerá a `mapOrgSiteFeatures(entitlements, settings)` y cada flag
 * será `has(key) && settings.isEnabled(key)` (la org podrá apagar lo que tiene). No hay
 * settings todavía; este es el punto de enganche.
 *
 * features/org-site NO importa features/entitlements (FSD §3.1): recibe el conjunto ya
 * resuelto desde la capa app/ y solo conoce su tipo, de shared.
 */
export function mapOrgSiteFeatures(entitlements: Pick<EntitlementSet, "has">): OrgSiteFeatures {
	return {
		whatsappCta: entitlements.has("site.whatsapp_cta"),
		services: entitlements.has("site.services"),
		venueRentals: entitlements.has("site.venue_rentals"),
	};
}
