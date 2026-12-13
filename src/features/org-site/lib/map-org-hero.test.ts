import { describe, expect, it } from "vitest";
import { mapOrgHero, type MapOrgHeroInput } from "./map-org-hero";
import { buildLeagueDto } from "./league-dto.fixture";
import { EMPTY_SITE_CONTACT } from "./site-contact";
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

function buildInput(overrides: Partial<MapOrgHeroInput> = {}): MapOrgHeroInput {
	return {
		name: "novofut",
		city: "tijuana",
		logoUrl: null,
		status: "verified",
		counts: COUNTS,
		hasResults: true,
		leagueCards: [],
		matches: { today: [], upcoming: [], recent: [], defaultTab: "recent", isEmpty: true },
		contact: EMPTY_SITE_CONTACT,
		messages: { registerFor: () => "inscribir", contact: "contacto" },
		...overrides,
	};
}

describe("mapOrgHero", () => {
	it("mapea una organización verificada con temporada en curso", () => {
		const hero = mapOrgHero(buildInput({ logoUrl: "https://example.com/logo.png" }));

		expect(hero).toMatchObject({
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
		const hero = mapOrgHero(
			buildInput({ name: "Liga Nueva", status: "trial", counts: EMPTY_COUNTS, hasResults: false }),
		);

		expect(hero.isVerified).toBe(false);
		expect(hero.isTrial).toBe(true);
	});

	it("isEmpty es true solo cuando no hay resultados NI goles acumulados", () => {
		const empty = buildInput({ counts: EMPTY_COUNTS, hasResults: false });
		expect(mapOrgHero(empty).isEmpty).toBe(true);
		expect(mapOrgHero({ ...empty, hasResults: true }).isEmpty).toBe(false);
	});

	it("ignora artículos iniciales al calcular la inicial", () => {
		expect(mapOrgHero(buildInput({ name: "La Envidia FC" })).initial).toBe("E");
	});

	it("parte el nombre para el wordmark", () => {
		expect(mapOrgHero(buildInput({ name: "NovoFut" })).wordmark).toEqual({
			lead: "Novo",
			accent: "Fut",
			tier: "lg",
		});
	});

	it("sin contacto ni ligas: frase, CTA y datos prácticos son null", () => {
		const hero = mapOrgHero(buildInput());

		expect(hero.tagline).toBeNull();
		expect(hero.cta).toBeNull();
		expect(hero.info).toBeNull();
		expect(hero.leagues).toEqual([]);
		expect(hero.hasMoreLeagues).toBe(false);
	});

	it("caso A: «Acerca de» + liga abierta + WhatsApp + partidos hoy", () => {
		const hero = mapOrgHero(
			buildInput({
				leagueCards: [
					buildLeagueDto({ status: "registration_open", registrationCutoffMatchday: 3 }),
				],
				contact: { ...EMPTY_SITE_CONTACT, whatsapp: "526641234567", about: "Ligas para todos" },
				matches: {
					today: [
						{
							id: "m1",
							home: { id: "a", name: "A", color: null },
							away: { id: "b", name: "B", color: null },
							leagueLabel: "x",
							leagueHref: null,
							dateLabel: "Dom",
							timeLabel: "19:40",
						},
					],
					upcoming: [],
					recent: [],
					defaultTab: "today",
					isEmpty: false,
				},
			}),
		);

		expect(hero.tagline).toEqual({ kind: "about", text: "Ligas para todos" });
		expect(hero.cta?.kind).toBe("register");
		expect(hero.live).toEqual({ kind: "today", count: 1, firstTimeLabel: "19:40" });
		expect(hero.leagues).toHaveLength(1);
	});

	it("caso C: sin número de WhatsApp no hay CTA aunque haya inscripción abierta", () => {
		const hero = mapOrgHero(
			buildInput({ leagueCards: [buildLeagueDto({ status: "registration_open" })] }),
		);
		expect(hero.cta).toBeNull();
	});

	it("caso D: en prueba y sin partidos hoy → próxima jornada y una sola liga", () => {
		const hero = mapOrgHero(
			buildInput({
				status: "trial",
				leagueCards: [buildLeagueDto({ dayOfWeek: "martes" })],
				matches: {
					today: [],
					upcoming: [
						{
							id: "m2",
							home: { id: "a", name: "A", color: null },
							away: { id: "b", name: "B", color: null },
							leagueLabel: "x",
							leagueHref: null,
							dateLabel: "Mar 16 dic",
							timeLabel: "19:40",
						},
					],
					recent: [],
					defaultTab: "upcoming",
					isEmpty: false,
				},
			}),
		);

		expect(hero.isVerified).toBe(false);
		expect(hero.live).toEqual({ kind: "next", dateLabel: "Mar 16 dic", timeLabel: "19:40" });
		expect(hero.tagline?.kind).toBe("generated");
	});
});
