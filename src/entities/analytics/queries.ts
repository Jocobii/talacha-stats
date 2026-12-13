/**
 * entities/analytics/queries.ts
 * Lecturas de la tabla page_views para el dashboard de admin.
 */

import { db, pageViews } from "@/db";
import { sql } from "drizzle-orm";
import { unstable_cache } from "next/cache";

export const getUniqueVisitorCount = unstable_cache(
	async () => {
		const [row] = await db
			.select({ total: sql<number>`count(distinct visitor_id)::int` })
			.from(pageViews);
		return row?.total ?? 0;
	},
	["unique-visitor-count"],
	{ revalidate: 3600 },
);

export async function recordVisit(visitorId: string, page: string): Promise<void> {
	await db.insert(pageViews).values({ visitorId, page });
}
