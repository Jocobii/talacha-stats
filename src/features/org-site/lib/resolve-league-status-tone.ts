import type { LeagueSiteStatus } from "@/entities/organization";

/** Tono de Chip/borde por estado de liga (§8.5 del plan): regular → brand,
 * playoffs → amber, registration_open → blue, finished/not_started → neutral. */
export type LeagueStatusChipTone = "brand" | "amber" | "blue" | "neutral";

const STATUS_TONE: Record<LeagueSiteStatus, LeagueStatusChipTone> = {
	regular: "brand",
	playoffs: "amber",
	registration_open: "blue",
	finished: "neutral",
	not_started: "neutral",
};

export function resolveLeagueStatusTone(status: LeagueSiteStatus): LeagueStatusChipTone {
	return STATUS_TONE[status];
}
