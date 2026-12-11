/**
 * features/org-site/lib/map-rules.ts
 *
 * Mapea `PublicOrgRulesDto` (entities/organization-config) a `RulesView`
 * (§7.3 del plan). Los `value` son siempre crudos (número como string, o ""
 * cuando no aplica) — nunca prosa: el Server Component arma el texto final
 * vía i18n, y para los dos casos especiales (blueCardMeaning !== "temp",
 * reinforcementLimit null) branchea directo sobre `raw`, que viaja completo
 * en el ViewModel para eso (§7.2).
 */

import { BLUE_CARD_TEMP_DURATION_MINUTES } from "@/entities/organization-config";
import type { PublicOrgRulesDto } from "@/entities/organization-config";
import type { RuleTileView, RulesView } from "../types";

function buildBlueTile(rules: PublicOrgRulesDto): RuleTileView | null {
	if (rules.blueCardMeaning === "none") return null;
	return {
		key: "blue",
		value: rules.blueCardMeaning === "temp" ? String(BLUE_CARD_TEMP_DURATION_MINUTES) : "",
		tone: "blue",
	};
}

export function mapRules(rules: PublicOrgRulesDto): RulesView {
	const tiles: RuleTileView[] = [
		{ key: "win", value: String(rules.pointsWin), tone: "brand" },
		{ key: "draw", value: String(rules.pointsDraw), tone: "ink" },
		{ key: "yellow", value: String(rules.yellowThreshold), tone: "amber" },
		{ key: "red", value: String(rules.redCardMatches), tone: "rose" },
	];

	const blueTile = buildBlueTile(rules);
	if (blueTile) tiles.push(blueTile);

	tiles.push({
		key: "reinforcements",
		value: rules.reinforcementLimit != null ? String(rules.reinforcementLimit) : "",
		tone: "ink",
	});

	return { tiles, tiebreakers: rules.tiebreakers, raw: rules };
}
