import { describe, it, expect } from "vitest";
import { filterTeamOptions } from "./filter-team-options";
import type { TeamOption } from "../types";

const t = (id: string, name: string, position: number): TeamOption => ({
	id,
	name,
	position,
	points: 0,
	played: 0,
});
const TEAMS = [t("1", "águilas", 1), t("2", "tiburones", 2), t("3", "Tecos FC", 3)];

describe("filterTeamOptions", () => {
	it("query vacío o con espacios devuelve todos, en el mismo orden", () => {
		expect(filterTeamOptions(TEAMS, "")).toEqual(TEAMS);
		expect(filterTeamOptions(TEAMS, "   ")).toEqual(TEAMS);
	});
	it("ignora acentos y mayúsculas", () => {
		expect(filterTeamOptions(TEAMS, "AGUILAS").map((x) => x.id)).toEqual(["1"]);
		expect(filterTeamOptions(TEAMS, "águ").map((x) => x.id)).toEqual(["1"]);
	});
	it("coincide por subcadena", () => {
		expect(filterTeamOptions(TEAMS, "te").map((x) => x.id)).toEqual(["3"]);
	});
	it("sin coincidencias devuelve vacío", () => {
		expect(filterTeamOptions(TEAMS, "zzz")).toEqual([]);
	});
	it("lista vacía no truena", () => {
		expect(filterTeamOptions([], "a")).toEqual([]);
	});
});
