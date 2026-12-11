/**
 * features/org-site/lib/map-league-switcher.ts
 *
 * Opciones del selector "Cambiar liga" (mockup E3, plan §16.4): las ligas
 * activas de la organización, marcando la actual. Las ligas terminadas no
 * aparecen (viven en "temporadas anteriores" del índice `/ligas`).
 */

import { titleCase } from "@/shared/lib/normalize";
import type { DayOfWeek } from "@/db/schema";
import type { OrgLeagueCardDto } from "@/entities/organization";
import type { LeagueSwitcherItemView } from "../league-page-types";
import { DAY_LABELS } from "../constants";
import { resolveLeagueStatusTone } from "./resolve-league-status-tone";

function toItem(league: OrgLeagueCardDto, currentId: string): LeagueSwitcherItemView {
	return {
		id: league.id,
		name: titleCase(league.name),
		href: league.slug ? `/${league.slug}` : null,
		dayLabel: DAY_LABELS[league.dayOfWeek as DayOfWeek] ?? titleCase(league.dayOfWeek),
		statusKey: league.status,
		tone: resolveLeagueStatusTone(league.status),
		lastJornada: league.lastJornada,
		isCurrent: league.id === currentId,
	};
}

export function mapLeagueSwitcher(
	leagues: OrgLeagueCardDto[],
	currentId: string,
): LeagueSwitcherItemView[] {
	return leagues
		.filter((league) => league.status !== "finished")
		.map((league) => toItem(league, currentId));
}
