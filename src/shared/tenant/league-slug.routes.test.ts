import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { RESERVED_LEAGUE_SLUGS } from "./league-slug";

const ORG_SITE_DIR = path.join(process.cwd(), "src/app/[locale]/(public)/org/[slug]");

function staticRouteFolders(): string[] {
	return readdirSync(ORG_SITE_DIR, { withFileTypes: true })
		.filter((entry) => entry.isDirectory())
		.map((entry) => entry.name)
		.filter((name) => !/^[[(_]/.test(name));
}

describe("rutas fijas del sitio de la org", () => {
	it("toda carpeta estática está en RESERVED_LEAGUE_SLUGS", () => {
		const missing = staticRouteFolders().filter((name) => !RESERVED_LEAGUE_SLUGS.has(name));
		expect(
			missing,
			`Rutas sin reservar: ${missing.join(", ")}. Agrégalas a RESERVED_LEAGUE_SLUGS en src/shared/tenant/league-slug.ts`,
		).toEqual([]);
	});
});
