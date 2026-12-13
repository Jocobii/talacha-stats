/**
 * features/org-site/lib/map-hero-live.ts
 *
 * Píldora de actividad del hero. Con partidos hoy: cantidad + hora del primero
 * (la lista de hoy llega ordenada por hora). Sin partidos hoy pero con próximos:
 * "Próxima jornada". Sin nada y con la temporada sin arrancar: "idle".
 * En cualquier otro caso → null (nunca "0 partidos").
 */

import type { HeroLiveView, MatchesSectionView } from "../types";

export function mapHeroLive(matches: MatchesSectionView, isEmpty: boolean): HeroLiveView | null {
	const [first] = matches.today;
	if (first) {
		return { kind: "today", count: matches.today.length, firstTimeLabel: first.timeLabel };
	}

	const [next] = matches.upcoming;
	if (next) return { kind: "next", dateLabel: next.dateLabel, timeLabel: next.timeLabel };

	return isEmpty ? { kind: "idle" } : null;
}
