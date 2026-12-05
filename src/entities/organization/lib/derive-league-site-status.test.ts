import { describe, it, expect } from "vitest";
import { deriveLeagueSiteStatus, type LeagueSiteStatusInput } from "./derive-league-site-status";

const base: LeagueSiteStatusInput = {
	leagueStatus: "active",
	hasActiveBracket: false,
	registrationCutoffMatchday: null,
	lastJornada: 5,
};

describe("deriveLeagueSiteStatus", () => {
	it("liga finalizada → finished, sin importar lo demás", () => {
		expect(
			deriveLeagueSiteStatus({
				...base,
				leagueStatus: "finished",
				hasActiveBracket: true,
				registrationCutoffMatchday: 10,
				lastJornada: null,
			}),
		).toBe("finished");
	});

	it("bracket de playoffs activo → playoffs", () => {
		expect(deriveLeagueSiteStatus({ ...base, hasActiveBracket: true })).toBe("playoffs");
	});

	it("bracket activo y además inscripciones abiertas → gana playoffs", () => {
		expect(
			deriveLeagueSiteStatus({
				...base,
				hasActiveBracket: true,
				registrationCutoffMatchday: 10,
				lastJornada: 3,
			}),
		).toBe("playoffs");
	});

	it("cutoff definido y aún no alcanzado → registration_open", () => {
		expect(
			deriveLeagueSiteStatus({ ...base, registrationCutoffMatchday: 10, lastJornada: 3 }),
		).toBe("registration_open");
	});

	it("cutoff definido pero ya alcanzado → no es registration_open", () => {
		expect(deriveLeagueSiteStatus({ ...base, registrationCutoffMatchday: 3, lastJornada: 5 })).toBe(
			"regular",
		);
	});

	it("cutoff definido, sin jornadas jugadas aún (lastJornada null) → registration_open", () => {
		expect(
			deriveLeagueSiteStatus({ ...base, registrationCutoffMatchday: 1, lastJornada: null }),
		).toBe("registration_open");
	});

	it("sin cutoff y sin jornadas jugadas → not_started", () => {
		expect(
			deriveLeagueSiteStatus({ ...base, registrationCutoffMatchday: null, lastJornada: null }),
		).toBe("not_started");
	});

	it("sin cutoff, con jornadas jugadas → regular", () => {
		expect(deriveLeagueSiteStatus(base)).toBe("regular");
	});
});
