import { MessageCircle } from "lucide-react";
import { Chip } from "@/shared/ui";
import { Stack } from "@/shared/ui/layout";
import type { VenueAmenityId } from "@/shared/venue-amenities/amenities";
import type { VenueRentalView } from "../../types";

/** Máximo de chips visibles; el resto se resume en "+N". */
const MAX_VISIBLE_AMENITIES = 4;

export type RentalBlockLabels = {
	/** ICU ya resuelto por el caller: ("$600") → "Desde $600/h". */
	priceFrom: (price: string) => string;
	rent: string;
	askPrice: string;
	amenities: Record<VenueAmenityId, string>;
};

/**
 * Bloque de renta de una cancha (F6): precio, amenidades y botón de WhatsApp.
 * Reutilizable por el bloque "Renta de canchas" del rediseño de /servicios.
 * Sin `whatsappHref` es informativo (sin botón). Solo tokens del tema, sin urgencia falsa.
 */
export function RentalBlock({
	rental,
	labels,
}: {
	rental: VenueRentalView;
	labels: RentalBlockLabels;
}) {
	const visible = rental.amenities.slice(0, MAX_VISIBLE_AMENITIES);
	const hidden = rental.amenities.length - visible.length;

	return (
		<Stack gap="xs" className="border-t border-line pt-3 mt-1">
			{rental.priceLabel && (
				<p className="font-display text-lg font-bold text-brand-ink">
					{labels.priceFrom(rental.priceLabel)}
				</p>
			)}
			{visible.length > 0 && (
				<ul className="flex flex-wrap gap-1.5" aria-label={labels.rent}>
					{visible.map((id) => (
						<li key={id}>
							<Chip tone="neutral" size="sm">
								{labels.amenities[id]}
							</Chip>
						</li>
					))}
					{hidden > 0 && (
						<li>
							<Chip tone="neutral" size="sm">{`+${hidden}`}</Chip>
						</li>
					)}
				</ul>
			)}
			{rental.whatsappHref && (
				<a
					href={rental.whatsappHref}
					target="_blank"
					rel="noopener noreferrer"
					className="mt-1 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand px-4 text-sm font-bold text-pitch transition hover:bg-brand-dim"
				>
					<MessageCircle size={16} strokeWidth={2} aria-hidden="true" />
					{rental.priceLabel ? labels.rent : labels.askPrice}
				</a>
			)}
		</Stack>
	);
}
