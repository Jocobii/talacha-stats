import type { VenueCardView } from "../../types";
import { SiteSection } from "../SiteSection";
import { VenueCard, type VenueCardLabels } from "./VenueCard";

export type OrgVenuesLabels = { title: string } & VenueCardLabels;

/** Zona de canchas (§8.6). Sin canchas → la sección no se renderiza. */
export function OrgVenuesSection({
	venues,
	labels,
}: {
	venues: VenueCardView[];
	labels: OrgVenuesLabels;
}) {
	if (venues.length === 0) return null;

	return (
		<SiteSection title={labels.title}>
			<div className="grid gap-4 sm:grid-cols-2">
				{venues.map((venue) => (
					<VenueCard key={venue.id} venue={venue} labels={labels} />
				))}
			</div>
		</SiteSection>
	);
}
