/**
 * entities/organization-config/queries.ts
 * Acceso a DB para organization_config. Sin validación de negocio — eso
 * vive en la feature que la use (tournament-rules o el seed de alta de liga).
 */

import { eq } from "drizzle-orm";
import { db } from "@/db";
import { organizationConfig } from "@/db/schema";
import { DEFAULT_TIEBREAKERS } from "@/entities/league-config";
import type { OrganizationConfigDto, PublicOrgRulesDto } from "./model";

type DbTx = Parameters<Parameters<typeof db.transaction>[0]>[0];
type DbOrTx = typeof db | DbTx;

export const ORGANIZATION_CONFIG_DTO_COLUMNS = {
	organizationId: organizationConfig.organizationId,
	pointsWin: organizationConfig.pointsWin,
	pointsDraw: organizationConfig.pointsDraw,
	tiebreakers: organizationConfig.tiebreakers,
	yellowThreshold: organizationConfig.yellowThreshold,
	redCardMatches: organizationConfig.redCardMatches,
	blueCardMeaning: organizationConfig.blueCardMeaning,
	reinforcementLimit: organizationConfig.reinforcementLimit,
	financeLevel: organizationConfig.financeLevel,
} as const;

/** null si la organización nunca configuró su default (caso normal — informal). */
export async function findOrganizationConfig(
	organizationId: string,
	client: DbOrTx = db,
): Promise<OrganizationConfigDto | null> {
	const rows = await client
		.select(ORGANIZATION_CONFIG_DTO_COLUMNS)
		.from(organizationConfig)
		.where(eq(organizationConfig.organizationId, organizationId))
		.limit(1);
	return rows[0] ?? null;
}

/**
 * Config resuelta con defaults en memoria cuando la organización nunca
 * guardó un default propio — mismo patrón que findLeagueConfigOrDefaults.
 */
export async function findOrganizationConfigOrDefaults(
	organizationId: string,
): Promise<OrganizationConfigDto> {
	const config = await findOrganizationConfig(organizationId);
	if (config) return config;
	return {
		organizationId,
		pointsWin: 3,
		pointsDraw: 1,
		tiebreakers: DEFAULT_TIEBREAKERS,
		yellowThreshold: 5,
		redCardMatches: 1,
		blueCardMeaning: "temp",
		reinforcementLimit: null,
		financeLevel: 0,
	};
}

/**
 * Reglamento público del sitio de organización (docs/ORG-SITE-
 * IMPLEMENTATION-PLAN.md §6.6, decisión D2 — org-level, no por liga).
 * No importar `features/organization-rules` (feature de admin; sería
 * feature→feature, prohibido por FSD §3.1): esta función vive en la entidad
 * y reusa `findOrganizationConfigOrDefaults` directamente.
 */
export async function getPublicOrganizationRules(
	organizationId: string,
): Promise<PublicOrgRulesDto> {
	const config = await findOrganizationConfigOrDefaults(organizationId);
	return {
		pointsWin: config.pointsWin,
		pointsDraw: config.pointsDraw,
		// "name" es el desempate técnico interno — nunca se expone (ver
		// USER_TIEBREAKER_CRITERIA en entities/league-config/model.ts).
		tiebreakers: config.tiebreakers.filter((t) => t !== "name"),
		yellowThreshold: config.yellowThreshold,
		redCardMatches: config.redCardMatches,
		blueCardMeaning: config.blueCardMeaning,
		reinforcementLimit: config.reinforcementLimit,
	};
}

export async function upsertOrganizationConfig(
	organizationId: string,
	values: Partial<Omit<OrganizationConfigDto, "organizationId">>,
): Promise<OrganizationConfigDto> {
	const [row] = await db
		.insert(organizationConfig)
		.values({ organizationId, ...values })
		.onConflictDoUpdate({
			target: organizationConfig.organizationId,
			set: { ...values, updatedAt: new Date() },
		})
		.returning(ORGANIZATION_CONFIG_DTO_COLUMNS);
	return row!;
}
