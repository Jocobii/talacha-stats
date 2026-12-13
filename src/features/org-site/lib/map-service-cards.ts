import type { SiteService } from "@/db/schema";
import { buildWhatsappUrl } from "@/shared/lib/whatsapp";
import { toServiceIconId } from "@/shared/site-services/icons";
import type { ServiceCardView } from "../types";

/** Filas ya filtradas (activas) → tarjetas públicas. Sin número, o sin módulo de
 *  WhatsApp (`whatsapp = null`), la tarjeta no lleva botón. */
export function mapServiceCards(
	rows: readonly SiteService[],
	whatsapp: string | null,
	messageFor: (title: string) => string,
): ServiceCardView[] {
	return rows.map((row) => ({
		id: row.id,
		title: row.title,
		description: row.description,
		priceLabel: row.priceLabel,
		icon: toServiceIconId(row.icon),
		whatsappHref: whatsapp ? buildWhatsappUrl(whatsapp, messageFor(row.title)) : null,
	}));
}
