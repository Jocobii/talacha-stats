import { describe, expect, it } from "vitest";
import { buildOrgNav, resolveActiveNavId } from "./org-nav";

const labels = {
	home: "Home",
	ligas: "Ligas",
	ranking: "Ranking",
	analisis: "Análisis",
	reglamento: "Reglamento",
	servicios: "Servicios",
	canchas: "Canchas",
};

describe("buildOrgNav", () => {
	it("con varias ligas, Ligas/Ranking apuntan a las rutas agregadas", () => {
		const nav = buildOrgNav(
			[
				{ slug: "liga-a", name: "Liga A" },
				{ slug: "liga-b", name: "Liga B" },
			],
			labels,
		);

		expect(nav.find((item) => item.id === "ligas")?.href).toBe("/ligas");
		expect(nav.find((item) => item.id === "ranking")?.href).toBe("/ranking");
	});

	it("con una sola liga, Ligas/Ranking apuntan a los tabs de esa liga", () => {
		const nav = buildOrgNav([{ slug: "liga-martes", name: "Liga Martes" }], labels);

		expect(nav.find((item) => item.id === "ligas")?.href).toBe("/liga-martes");
		expect(nav.find((item) => item.id === "ranking")?.href).toBe("/liga-martes?tab=tabla");
	});

	it("Análisis: con varias ligas va al selector /analisis", () => {
		const nav = buildOrgNav([], labels);
		expect(nav.find((item) => item.id === "analisis")?.href).toBe("/analisis");
	});

	it("Análisis: con una sola liga va directo a su análisis", () => {
		const nav = buildOrgNav([{ slug: "liga-martes", name: "Liga Martes" }], labels);
		expect(nav.find((item) => item.id === "analisis")?.href).toBe("/liga-martes/analisis");
	});

	it("Reglamento ya no es 'Pronto': apunta a /reglamento", () => {
		const nav = buildOrgNav([], labels);
		expect(nav.find((item) => item.id === "reglamento")?.href).toBe("/reglamento");
	});
});

describe("buildOrgNav · servicios", () => {
	it("sin servicios (módulo apagado o catálogo vacío) no aparece", () => {
		expect(buildOrgNav([], labels).some((item) => item.id === "servicios")).toBe(false);
	});

	it("con servicios apunta a /servicios y va antes de Reglamento", () => {
		const nav = buildOrgNav([], labels, true);
		const ids = nav.map((item) => item.id);
		expect(nav.find((item) => item.id === "servicios")?.href).toBe("/servicios");
		expect(ids.indexOf("servicios")).toBeLessThan(ids.indexOf("reglamento"));
	});
});

describe("buildOrgNav · canchas", () => {
	it("sin renta (módulo apagado o sin canchas rentables) no aparece", () => {
		expect(buildOrgNav([], labels).some((item) => item.id === "canchas")).toBe(false);
	});

	it("con renta apunta a /canchas y va antes de Reglamento", () => {
		const nav = buildOrgNav([], labels, false, true);
		const ids = nav.map((item) => item.id);
		expect(nav.find((item) => item.id === "canchas")?.href).toBe("/canchas");
		expect(ids.indexOf("canchas")).toBeLessThan(ids.indexOf("reglamento"));
	});
});

describe("resolveActiveNavId", () => {
	it("marca 'canchas' en /canchas y no 'ligas'", () => {
		expect(resolveActiveNavId("/canchas")).toBe("canchas");
	});

	it("marca 'servicios' en /servicios y no 'ligas'", () => {
		expect(resolveActiveNavId("/servicios")).toBe("servicios");
	});

	it("marca 'ligas' en /ligas", () => {
		expect(resolveActiveNavId("/ligas")).toBe("ligas");
	});

	it("marca 'home' en la raíz", () => {
		expect(resolveActiveNavId("/")).toBe("home");
	});

	it("marca 'ranking' en /ranking", () => {
		expect(resolveActiveNavId("/ranking")).toBe("ranking");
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
