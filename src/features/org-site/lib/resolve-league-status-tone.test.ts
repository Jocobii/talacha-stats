import { describe, expect, it } from "vitest";
import { resolveLeagueStatusTone } from "./resolve-league-status-tone";

describe("resolveLeagueStatusTone", () => {
	it("mapea cada estado a su tono", () => {
		expect(resolveLeagueStatusTone("regular")).toBe("brand");
		expect(resolveLeagueStatusTone("playoffs")).toBe("amber");
		expect(resolveLeagueStatusTone("registration_open")).toBe("blue");
		expect(resolveLeagueStatusTone("finished")).toBe("neutral");
		expect(resolveLeagueStatusTone("not_started")).toBe("neutral");
	});
});
