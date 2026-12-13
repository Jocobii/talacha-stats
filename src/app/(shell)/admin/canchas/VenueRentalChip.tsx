import type { Venue } from "@/db/schema";

/** "Se renta · $600/h" para la tarjeta del admin. Solo se monta si la org tiene el módulo. */
export function VenueRentalChip({ venue }: { venue: Pick<Venue, "isRentable" | "pricePerHour"> }) {
	if (!venue.isRentable) return null;
	const price = venue.pricePerHour
		? `$${Math.round(Number(venue.pricePerHour)).toLocaleString("es-MX")}/h`
		: null;

	return (
		<span className="inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-full bg-brand/10 text-brand-ink">
			Se renta{price ? ` · ${price}` : ""}
		</span>
	);
}
