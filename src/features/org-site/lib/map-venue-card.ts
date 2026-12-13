/**
 * features/org-site/lib/map-venue-card.ts
 *
 * Mapea `OrgPublicVenueDto` (entities/organization) a `VenueCardView`
 * (§7.3 del plan). Agrupa las ventanas por liga+día → una entrada de
 * `schedule` por (liga, día), con su(s) horario(s) unidos ("19:40–22:10" o
 * "09:00–11:00 · 19:40–22:10" si hay varias ventanas ese día), ordenadas
 * lunes→domingo (WEEKDAY_ORDER).
 */

import { titleCase } from "@/shared/lib/normalize";
import type { DayOfWeek } from "@/db/schema";
import type { OrgPublicVenueDto } from "@/entities/organization";
import type { VenueCardView } from "../types";
import { DAY_LABELS, WEEKDAY_ORDER } from "../constants";
import { mapVenueRental, type VenueRentalContext } from "./map-venue-rental";

type DayGroup = {
	leagueName: string;
	leagueHref: string | null;
	dayOfWeek: string;
	windows: { start: string; end: string }[];
};

function groupByLeagueAndDay(schedule: OrgPublicVenueDto["schedule"]): Map<string, DayGroup> {
	const groups = new Map<string, DayGroup>();

	for (const w of schedule) {
		const key = `${w.leagueId}:${w.dayOfWeek}`;
		const group = groups.get(key) ?? {
			leagueName: titleCase(w.leagueName),
			leagueHref: w.leagueSlug ? `/${w.leagueSlug}` : null,
			dayOfWeek: w.dayOfWeek,
			windows: [],
		};
		group.windows.push({ start: w.startTime, end: w.endTime });
		groups.set(key, group);
	}

	return groups;
}

function buildDayLabel(group: DayGroup): string {
	const dayName = DAY_LABELS[group.dayOfWeek as DayOfWeek] ?? titleCase(group.dayOfWeek);
	const times = [...group.windows]
		.sort((a, b) => a.start.localeCompare(b.start))
		.map((w) => `${w.start}–${w.end}`)
		.join(" · ");

	return `${dayName} ${times}`;
}

function weekdayRank(dayOfWeek: string): number {
	const index = WEEKDAY_ORDER.indexOf(dayOfWeek as DayOfWeek);
	return index === -1 ? WEEKDAY_ORDER.length : index;
}

/** `rentals` solo se pasa con el módulo `site.venue_rentals` habilitado; sin él `rental` es null. */
export function mapVenueCard(
	venue: OrgPublicVenueDto,
	rentals?: VenueRentalContext,
): VenueCardView {
	const name = titleCase(venue.name);
	const groups = [...groupByLeagueAndDay(venue.schedule).values()].sort(
		(a, b) => weekdayRank(a.dayOfWeek) - weekdayRank(b.dayOfWeek),
	);

	return {
		id: venue.id,
		name,
		address: venue.address,
		color: venue.color,
		capacity: venue.capacity,
		rental: mapVenueRental(venue, name, rentals),
		schedule: groups.map((g) => ({
			leagueName: g.leagueName,
			leagueHref: g.leagueHref,
			label: buildDayLabel(g),
		})),
	};
}
