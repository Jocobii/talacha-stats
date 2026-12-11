/**
 * features/org-site/lib/map-suspensions.ts
 *
 * Sancionados vigentes (mockup B1/B2): jugador, equipo, motivo y avance de
 * la sanción. Por fechas → "Cumplidas X de Y" con segmentos; por tiempo →
 * fecha de fin; permanente → indefinida (el mockup solo dibuja el caso por
 * fechas, los otros dos existen en `suspensions.duration_type`).
 */

import { titleCase } from "@/shared/lib/normalize";
import type { PublicSuspensionListItem } from "@/entities/suspension/queries";
import type { SuspensionView } from "../league-page-types";
import { getPlayerInitials } from "./get-player-initials";

const REASON: Record<PublicSuspensionListItem["reason"], SuspensionView["reason"]> = {
	red_card: "redCard",
	yellow_accumulation: "yellowAccumulation",
	manual: "manual",
};

function durationOf(s: PublicSuspensionListItem): SuspensionView["duration"] {
	if (s.durationType === "time" && s.endsOn) return { kind: "time", endsOn: s.endsOn };
	if (s.durationType === "matches") {
		return { kind: "matches", served: s.matchesServed, total: s.matchesTotal ?? 0 };
	}
	return { kind: "permanent" };
}

export function mapSuspension(s: PublicSuspensionListItem): SuspensionView {
	const playerName = titleCase(s.playerName);
	return {
		id: s.id,
		playerName,
		initials: getPlayerInitials(playerName),
		team: { id: s.teamId, name: titleCase(s.teamName), color: s.teamColor },
		reason: REASON[s.reason],
		reasonDetail: s.reasonDetail,
		duration: durationOf(s),
	};
}
