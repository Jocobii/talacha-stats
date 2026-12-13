import { describe, expect, it } from "vitest";
import { mapHeroCta } from "./map-hero-cta";
import { buildLeagueDto } from "./league-dto.fixture";

const WHATSAPP = "526641234567";

function build(leagues: ReturnType<typeof buildLeagueDto>[], whatsapp: string | null = WHATSAPP) {
	return mapHeroCta({
		whatsapp,
		leagues,
		registerFor: (league) => (league ? `inscribir:${league}` : "inscribir"),
		contactMessage: "contacto",
	});
}

function messageOf(href: string): string | null {
	return new URL(href).searchParams.get("text");
}

const OPEN = { status: "registration_open", registrationCutoffMatchday: 3 } as const;

describe("mapHeroCta", () => {
	it("sin número de WhatsApp → null", () => {
		expect(build([buildLeagueDto(OPEN)], null)).toBeNull();
	});

	it("con número roto → null (no se arma un link inválido)", () => {
		expect(build([buildLeagueDto(OPEN)], "123")).toBeNull();
	});

	it("una liga abierta → register, con la liga en el mensaje y su jornada de corte", () => {
		const cta = build([buildLeagueDto(OPEN), buildLeagueDto({ id: "l2", name: "liga lunes" })]);

		expect(cta?.kind).toBe("register");
		expect(messageOf(cta!.href)).toBe("inscribir:Liga Domingo");
		expect(cta?.deadline).toEqual({ league: "Liga Domingo", cutoffMatchday: 3 });
	});

	it("una liga abierta sin jornada de corte → register sin línea de cierre", () => {
		const cta = build([buildLeagueDto({ status: "registration_open" })]);
		expect(cta?.kind).toBe("register");
		expect(cta?.deadline).toBeNull();
	});

	it("varias abiertas → mensaje genérico y sin línea de cierre", () => {
		const cta = build([
			buildLeagueDto(OPEN),
			buildLeagueDto({ ...OPEN, id: "l2", name: "liga lunes" }),
		]);

		expect(cta?.kind).toBe("register");
		expect(messageOf(cta!.href)).toBe("inscribir");
		expect(cta?.deadline).toBeNull();
	});

	it("ninguna abierta → contact con el mensaje de contacto", () => {
		const cta = build([buildLeagueDto()]);
		expect(cta?.kind).toBe("contact");
		expect(messageOf(cta!.href)).toBe("contacto");
		expect(cta?.deadline).toBeNull();
	});

	it("sin ligas pero con WhatsApp → contact", () => {
		expect(build([])?.kind).toBe("contact");
	});
});
