/**
 * entities/organization/bracket-queries.ts
 *
 * Bracket(s) de liguilla de una liga para la página pública (antes era un
 * `db.query` directo en `app/.../[leagueSlug]/page.tsx`, contra §3.2/§4.2
 * AGENTS.md). Archivo propio porque `queries.ts` ya es legacy de >1600 líneas.
 * Solo lectura; incluye el color de cada equipo para sus escudos.
 */

import { db } from "@/db";
import { playoffBrackets } from "@/db/schema";
import { asc, eq } from "drizzle-orm";

const TEAM_COLUMNS = { id: true, name: true, color: true } as const;

export type PublicBracketTeam = { id: string; name: string; color: string | null };

export type PublicBracketDto = {
	id: string;
	zoneName: string;
	zoneColor: string;
	slots: {
		id: string;
		round: number;
		slotIndex: number;
		isThirdPlace: boolean;
		isBye: boolean;
		homeTeam: PublicBracketTeam | null;
		awayTeam: PublicBracketTeam | null;
		winnerId: string | null;
	}[];
};

export async function getPublicLeagueBrackets(leagueId: string): Promise<PublicBracketDto[]> {
	const rows = await db.query.playoffBrackets.findMany({
		where: eq(playoffBrackets.leagueId, leagueId),
		orderBy: [asc(playoffBrackets.createdAt)],
		with: {
			slots: { with: { homeTeam: { columns: TEAM_COLUMNS }, awayTeam: { columns: TEAM_COLUMNS } } },
		},
	});
	return rows.map((b) => ({
		id: b.id,
		zoneName: b.zoneName,
		zoneColor: b.zoneColor,
		slots: b.slots.map((s) => ({
			id: s.id,
			round: s.round,
			slotIndex: s.slotIndex,
			isThirdPlace: s.isThirdPlace,
			isBye: s.isBye,
			homeTeam: s.homeTeam ?? null,
			awayTeam: s.awayTeam ?? null,
			winnerId: s.winnerId,
		})),
	}));
}
