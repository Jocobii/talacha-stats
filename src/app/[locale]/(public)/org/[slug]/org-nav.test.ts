import { describe, expect, it } from "vitest";
import { buildOrgNav, resolveActiveNavId } from "./org-nav";

const labels = {
	home: "Home",
	ligas: "Ligas",
	ranking: "Ranking",
	jornadas: "Jornadas",
	analisis: "Análisis",
	reglamento: "Reglamento",
};

describe("buildOrgNav", () => {
	it("con varias ligas, Ligas/Ranking/Jornadas apuntan a las rutas agregadas", () => {
		const nav = buildOrgNav(
			[
				{ slug: "liga-a", name: "Liga A" },
				{ slug: "liga-b", name: "Liga B" },
			],
			labels,
		);

		expect(nav.find((item) => item.id === "ligas")?.href).toBe("/#ligas");
		expect(nav.find((item) => item.id === "ranking")?.href).toBe("/ranking");
		expect(nav.find((item) => item.id === "jornadas")?.href).toBe("/jornadas");
	});

	it("con una sola liga, Ligas/Ranking/Jornadas apuntan a los tabs de esa liga", () => {
		const nav = buildOrgNav([{ slug: "liga-martes", name: "Liga Martes" }], labels);

		expect(nav.find((item) => item.id === "ligas")?.href).toBe("/liga-martes");
		expect(nav.find((item) => item.id === "ranking")?.href).toBe("/liga-martes?tab=tabla");
		expect(nav.find((item) => item.id === "jornadas")?.href).toBe("/liga-martes?tab=jornada");
	});

	it("Análisis sigue sin superficie pública (href null)", () => {
		const nav = buildOrgNav([], labels);
		expect(nav.find((item) => item.id === "analisis")?.href).toBeNull();
	});

	it("Reglamento ya no es 'Pronto': apunta a /reglamento", () => {
		const nav = buildOrgNav([], labels);
		expect(nav.find((item) => item.id === "reglamento")?.href).toBe("/reglamento");
	});
});

describe("resolveActiveNavId", () => {
	it("marca 'home' en la raíz", () => {
		expect(resolveActiveNavId("/")).toBe("home");
	});

	it("marca 'ranking' en /ranking", () => {
		expect(resolveActiveNavId("/ranking")).toBe("ranking");
	});

	it("marca 'jornadas' en /jornadas", () => {
		expect(resolveActiveNavId("/jornadas")).toBe("jornadas");
	});

	it("marca 'reglamento' en /reglamento", () => {
		expect(resolveActiveNavId("/reglamento")).toBe("reglamento");
	});

	it("marca 'ligas' en cualquier página de liga", () => {
		expect(resolveActiveNavId("/liga-martes")).toBe("ligas");
		expect(resolveActiveNavId("/liga-martes/tabla")).toBe("ligas");
	});

	it("no marca nada en /player/...", () => {
		expect(resolveActiveNavId("/player/123")).toBe("");
	});
});
