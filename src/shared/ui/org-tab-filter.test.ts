import { describe, expect, it } from "vitest";
import { filterTabsByFeatures } from "./org-tab-filter";

const tabs = [
	{ label: "General" },
	{ label: "Servicios", requiredFeature: "site.services" as const },
	{ label: "Miembros" },
];

describe("filterTabsByFeatures", () => {
	it("sin requiredFeature siempre pasa", () => {
		expect(filterTabsByFeatures(tabs, []).map((t) => t.label)).toEqual(["General", "Miembros"]);
	});

	it("con requiredFeature solo si está habilitada, conservando el orden", () => {
		expect(filterTabsByFeatures(tabs, ["site.services"]).map((t) => t.label)).toEqual([
			"General",
			"Servicios",
			"Miembros",
		]);
	});

	it("otra feature habilitada no desbloquea la pestaña", () => {
		expect(filterTabsByFeatures(tabs, ["site.whatsapp_cta"])).toHaveLength(2);
	});
});
