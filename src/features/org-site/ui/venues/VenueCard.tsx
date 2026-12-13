import { Stack } from "@/shared/ui/layout";
import { Typography, Chip } from "@/shared/ui";
import { Link } from "@/shared/i18n/navigation";
import type { VenueCardView } from "../../types";
import { RentalBlock, type RentalBlockLabels } from "./RentalBlock";

export type VenueCardLabels = {
	/** ICU plural ya resuelto por el caller (`t("site.venues.capacity", {count})`). */
	capacity: (count: number) => string;
	playedHere: string;
	rental: RentalBlockLabels;
};

/** Tarjeta de cancha (§8.6). Con `site.venue_rentals` y cancha rentable monta `RentalBlock`
 * (precio, amenidades, botón de WhatsApp). Sin "Cómo llegar" ni fotos (fuera de alcance). */
export function VenueCard({ venue, labels }: { venue: VenueCardView; labels: VenueCardLabels }) {
	return (
		<div className="bg-surface border border-line rounded-xl overflow-hidden flex">
			<div
				className="w-[100px] sm:w-[180px] shrink-0 relative flex items-end p-2"
				style={{
					backgroundImage: `linear-gradient(160deg, ${venue.color}33, transparent)`,
					backgroundColor: "var(--color-surface-2)",
				}}
			>
				<Chip tone="neutral" size="sm">
					{labels.capacity(venue.capacity)}
				</Chip>
			</div>
			<Stack gap="xs" className="p-4 flex-1 min-w-0">
				<Typography variant="h4" truncate>
					{venue.name}
				</Typography>
				{venue.address && (
					<Typography variant="caption" tone="ink-2" truncate>
						{venue.address}
					</Typography>
				)}
				<div className="border-t border-line pt-2 mt-1">
					<Typography variant="eyebrow" tone="ink-2">
						{labels.playedHere}
					</Typography>
					<Stack gap="xs" className="mt-1.5">
						{venue.schedule.map((s, i) => (
							<div key={`${s.leagueName}-${i}`} className="flex items-center gap-2">
								<span
									className="w-1 h-4 rounded-full shrink-0"
									style={{ backgroundColor: venue.color }}
								/>
								{s.leagueHref ? (
									<Link href={s.leagueHref} className="text-xs font-semibold truncate">
										{s.leagueName}
									</Link>
								) : (
									<Typography variant="caption" weight="semibold" truncate>
										{s.leagueName}
									</Typography>
								)}
								<Typography variant="caption" tone="ink-2" className="shrink-0">
									{s.label}
								</Typography>
							</div>
						))}
					</Stack>
				</div>
				{venue.rental && <RentalBlock rental={venue.rental} labels={labels.rental} />}
			</Stack>
		</div>
	);
}
