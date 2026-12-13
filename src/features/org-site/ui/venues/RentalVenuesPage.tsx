import { Typography } from "@/shared/ui";
import type { VenueCardView } from "../../types";
import { VenueCard, type VenueCardLabels } from "./VenueCard";

export type RentalVenuesPageLabels = { title: string; subtitle: string } & VenueCardLabels;

/** Página `/canchas`: canchas en renta de la organización. Server Component puro. */
export function RentalVenuesPage({
	venues,
	labels,
}: {
	venues: VenueCardView[];
	labels: RentalVenuesPageLabels;
}) {
	return (
		<div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-5 py-10 sm:gap-8 sm:px-10 sm:py-[72px]">
			<header className="flex flex-col gap-2">
				<Typography variant="siteTitle" size="lg">
					{labels.title}
				</Typography>
				<Typography variant="bodySm" tone="ink-2">
					{labels.subtitle}
				</Typography>
			</header>
			<div className="grid gap-4 sm:grid-cols-2">
				{venues.map((venue) => (
					<VenueCard key={venue.id} venue={venue} labels={labels} />
				))}
			</div>
		</div>
	);
}
