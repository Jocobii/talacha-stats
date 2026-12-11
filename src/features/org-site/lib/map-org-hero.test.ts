import { describe, expect, it } from "vitest";
import { mapOrgHero } from "./map-org-hero";
import type { OrgPublicCounts } from "@/entities/organization";

const COUNTS: OrgPublicCounts = {
	activeLeagues: 3,
	teams: 24,
	players: 300,
	venues: 4,
	seasonGoals: 120,
};
const EMPTY_COUNTS: OrgPublicCounts = {
	activeLeagues: 1,
	teams: 8,
	players: 90,
	venues: 1,
	seasonGoals: 0,
};

describe("mapOrgHero", () => {
	it("mapea una organización verificada con temporada en curso", () => {
		const hero = mapOrgHero({
			name: "novofut",
			city: "tijuana",
			logoUrl: "https://example.com/logo.png",
			status: "verified",
			counts: COUNTS,
			hasResults: true,
		});

		expect(hero).toEqual({
			name: "Novofut",
			city: "Tijuana",
			logoUrl: "https://example.com/logo.png",
			initial: "N",
			isVerified: true,
			isTrial: false,
			isEmpty: false,
			counts: COUNTS,
		});
	});

	it("marca isTrial para organizaciones en trial", () => {
		const hero = mapOrgHero({
			name: "Liga Nueva",
			city: "Mexicali",
			logoUrl: null,
			status: "trial",
			counts: EMPTY_COUNTS,
			hasResults: false,
		});

		expect(hero.isVerified).toBe(false);
		expect(hero.isTrial).toBe(true);
	});

	it("isEmpty es true solo cuando no hay resultados NI goles acumulados", () => {
		expect(
			mapOrgHero({
				name: "x",
				city: "x",
				logoUrl: null,
				status: "verified",
				counts: EMPTY_COUNTS,
				hasResults: false,
			}).isEmpty,
		).toBe(true);

		expect(
			mapOrgHero({
				name: "x",
				city: "x",
				logoUrl: null,
				status: "verified",
				counts: EMPTY_COUNTS,
				hasResults: true,
			}).isEmpty,
		).toBe(false);
	});

	it("ignora artículos iniciales al calcular la inicial", () => {
		expect(
			mapOrgHero({
				name: "La Envidia FC",
				city: "x",
				logoUrl: null,
				status: "verified",
				counts: EMPTY_COUNTS,
				hasResults: false,
			}).initial,
		).toBe("E"); // "Envidia" (se ignora "La")
	});
});
