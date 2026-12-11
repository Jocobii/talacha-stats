import { describe, expect, it } from "vitest";
import { mapRules } from "./map-rules";
import { BLUE_CARD_TEMP_DURATION_MINUTES } from "@/entities/organization-config";
import type { PublicOrgRulesDto } from "@/entities/organization-config";

function buildRules(overrides: Partial<PublicOrgRulesDto> = {}): PublicOrgRulesDto {
	return {
		pointsWin: 3,
		pointsDraw: 1,
		tiebreakers: ["points", "head_to_head", "goal_diff"],
		yellowThreshold: 3,
		redCardMatches: 2,
		blueCardMeaning: "temp",
		reinforcementLimit: 2,
		...overrides,
	};
}

describe("mapRules", () => {
	it("siempre incluye win/draw/yellow/red", () => {
		const view = mapRules(buildRules());
		const keys = view.tiles.map((t) => t.key);
		expect(keys).toEqual(expect.arrayContaining(["win", "draw", "yellow", "red"]));
	});

	it("blue con meaning 'temp' usa BLUE_CARD_TEMP_DURATION_MINUTES como value", () => {
		const view = mapRules(buildRules({ blueCardMeaning: "temp" }));
		const blue = view.tiles.find((t) => t.key === "blue");
		expect(blue?.value).toBe(String(BLUE_CARD_TEMP_DURATION_MINUTES));
	});

	it("blue con meaning 'yellow' tiene value vacío (la UI branchea sobre raw.blueCardMeaning)", () => {
		const view = mapRules(buildRules({ blueCardMeaning: "yellow" }));
		const blue = view.tiles.find((t) => t.key === "blue");
		expect(blue?.value).toBe("");
	});

	it("omite el tile 'blue' por completo si meaning es 'none'", () => {
		const view = mapRules(buildRules({ blueCardMeaning: "none" }));
		expect(view.tiles.some((t) => t.key === "blue")).toBe(false);
	});

	it("reinforcements: value vacío cuando reinforcementLimit es null (sin límite)", () => {
		const view = mapRules(buildRules({ reinforcementLimit: null }));
		const tile = view.tiles.find((t) => t.key === "reinforcements");
		expect(tile?.value).toBe("");
	});

	it("conserva tiebreakers y el DTO crudo en raw", () => {
		const rules = buildRules();
		const view = mapRules(rules);
		expect(view.tiebreakers).toEqual(rules.tiebreakers);
		expect(view.raw).toBe(rules);
	});
});
