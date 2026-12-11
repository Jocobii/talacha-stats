import { describe, expect, it } from "vitest";
import type { OrgLeagueCardDto } from "@/entities/organization";
import { mapLeagueSwitcher } from "./map-league-switcher";

function league(overrides: Partial<OrgLeagueCardDto> = {}): OrgLeagueCardDto {
	return {
		id: "l1",
		slug: "liga-martes",
		name: "liga martes",
		category: null,
		dayOfWeek: "martes",
		season: "Apertura 2025",
		teamsCount: 12,
		lastJornada: 5,
		leader: null,
		topScorer: null,
		status: "regular",
		registrationCutoffMatchday: null,
		...overrides,
	};
}

describe("mapLeagueSwitcher", () => {
	it("marca la liga actual y arma href, día y tono", () => {
		const [item] = mapLeagueSwitcher([league()], "l1");
		expect(item).toEqual({
			id: "l1",
			name: "Liga Martes",
			href: "/liga-martes",
			dayLabel: "Martes",
			statusKey: "regular",
			tone: "brand",
			lastJornada: 5,
			isCurrent: true,
		});
	});

	it("las demás ligas no son la actual", () => {
		const items = mapLeagueSwitcher([league(), league({ id: "l2" })], "l1");
		expect(items.map((i) => i.isCurrent)).toEqual([true, false]);
	});

	it("excluye ligas terminadas", () => {
		const items = mapLeagueSwitcher([league({ status: "finished" }), league({ id: "l2" })], "l2");
		expect(items).toHaveLength(1);
	});

	it("href null sin slug y día con acento", () => {
		const [item] = mapLeagueSwitcher([league({ slug: null, dayOfWeek: "miercoles" })], "x");
		expect(item.href).toBeNull();
		expect(item.dayLabel).toBe("Miércoles");
	});

	it("tono por estado: liguilla ámbar, inscripciones azul", () => {
		const items = mapLeagueSwitcher(
			[league({ status: "playoffs" }), league({ id: "l2", status: "registration_open" })],
			"l1",
		);
		expect(items.map((i) => i.tone)).toEqual(["amber", "blue"]);
	});
});
