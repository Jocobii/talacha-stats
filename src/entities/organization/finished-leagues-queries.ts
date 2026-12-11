import "server-only";

/**
 * entities/organization/finished-leagues-queries.ts
 *
 * "Temporadas anteriores" del índice `/ligas` (plan §16, decisión E2): ligas
 * con `status = 'finished'` y quién terminó 1º en la tabla. Solo se entrega el
 * 1º de la tabla — nunca se le llama campeón (eso exige una final resuelta).
 */

import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { leagues } from "@/db/schema";
import { getLatestStandings } from "./queries";

export type OrgFinishedLeagueDto = {
	id: string;
	slug: string | null;
	name: string;
	category: string | null;
	season: string | null;
	firstPlace: { teamId: string; teamName: string; teamColor: string | null; points: number } | null;
};

export async function getOrgFinishedLeagues(orgId: string): Promise<OrgFinishedLeagueDto[]> {
	const rows = await db
		.select({
			id: leagues.id,
			slug: leagues.slug,
			name: leagues.name,
			category: leagues.category,
			season: leagues.season,
		})
		.from(leagues)
		.where(and(eq(leagues.organizationId, orgId), eq(leagues.status, "finished")))
		.orderBy(desc(leagues.season), desc(leagues.name));

	return Promise.all(
		rows.map(async (row) => {
			const { standings } = await getLatestStandings(row.id);
			const first = standings[0];
			return {
				...row,
				firstPlace: first
					? {
							teamId: first.team.id,
							teamName: first.team.name,
							teamColor: first.team.color ?? null,
							points: first.points,
						}
					: null,
			};
		}),
	);
}
