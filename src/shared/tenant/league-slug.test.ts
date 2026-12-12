import { describe, expect, it } from "vitest";
import { CreateLeagueSchema } from "@/types";
import {
	RESERVED_LEAGUE_SLUG_MESSAGE,
	avoidReservedLeagueSlug,
	isReservedLeagueSlug,
} from "./league-slug";

const BASE = { name: "Liga Martes", dayOfWeek: "tuesday", season: "2026" } as const;

describe("isReservedLeagueSlug", () => {
	it("marca rutas fijas y planeadas", () => {
		expect(isReservedLeagueSlug("canchas")).toBe(true);
		expect(isReservedLeagueSlug("ranking")).toBe(true);
	});

	it("deja pasar slugs normales y la cadena vacía", () => {
		expect(isReservedLeagueSlug("liga-martes-apertura-2026")).toBe(false);
		expect(isReservedLeagueSlug("")).toBe(false);
	});
});

describe("avoidReservedLeagueSlug", () => {
	it("agrega -liga a un slug reservado", () => {
		expect(avoidReservedLeagueSlug("canchas")).toBe("canchas-liga");
	});

	it("no toca un slug no reservado", () => {
		expect(avoidReservedLeagueSlug("comics-domingo-2026")).toBe("comics-domingo-2026");
	});
});

describe("CreateLeagueSchema.slug", () => {
	it("rechaza un slug reservado con mensaje claro", () => {
		const result = CreateLeagueSchema.safeParse({ ...BASE, slug: "servicios" });
		expect(result.success).toBe(false);
		if (!result.success) {
			expect(result.error.issues[0]?.message).toBe(RESERVED_LEAGUE_SLUG_MESSAGE);
		}
	});

	it("acepta un slug normal", () => {
		expect(CreateLeagueSchema.safeParse({ ...BASE, slug: "liga-martes" }).success).toBe(true);
	});

	it("acepta que no venga slug", () => {
		expect(CreateLeagueSchema.safeParse(BASE).success).toBe(true);
	});
});
