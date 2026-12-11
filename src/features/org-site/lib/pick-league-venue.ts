/**
 * features/org-site/lib/pick-league-venue.ts
 *
 * Tarjeta "Cancha" de la barra lateral (mockup B2): la primera cancha de la
 * org con horario asignado a esta liga, con su horario ("Martes 19:40–22:10")
 * tomado de `mapVenueCard` (misma etiqueta que la sección Canchas del home).
 */

import type { OrgPublicVenueDto } from "@/entities/organization";
import type { LeagueVenueView } from "../league-page-types";
import { mapVenueCard } from "./map-venue-card";

export function pickLeagueVenue(
	venues: OrgPublicVenueDto[],
	leagueId: string,
): LeagueVenueView | null {
	const venue = venues.find((v) => v.schedule.some((w) => w.leagueId === leagueId));
	if (!venue) return null;
	const own = { ...venue, schedule: venue.schedule.filter((w) => w.leagueId === leagueId) };
	const card = mapVenueCard(own);
	return { name: card.name, address: card.address, schedule: card.schedule[0]?.label ?? null };
}
