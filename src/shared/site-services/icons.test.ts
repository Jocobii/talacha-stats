import { describe, expect, it } from "vitest";
import {
	DEFAULT_SERVICE_ICON,
	SERVICE_ICON_IDS,
	SERVICE_ICON_LABELS,
	isServiceIconId,
	toServiceIconId,
} from "./icons";

describe("catálogo de íconos de servicios", () => {
	it("ids únicos y cada uno con etiqueta", () => {
		expect(new Set(SERVICE_ICON_IDS).size).toBe(SERVICE_ICON_IDS.length);
		for (const id of SERVICE_ICON_IDS) expect(SERVICE_ICON_LABELS[id].length).toBeGreaterThan(0);
	});

	it("isServiceIconId distingue ids válidos", () => {
		expect(isServiceIconId("trophy")).toBe(true);
		expect(isServiceIconId("rocket")).toBe(false);
	});

	it("toServiceIconId cae al ícono por defecto con valores desconocidos", () => {
		expect(toServiceIconId("shirt")).toBe("shirt");
		expect(toServiceIconId("lo-que-sea")).toBe(DEFAULT_SERVICE_ICON);
	});
});
