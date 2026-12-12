import { describe, expect, it } from "vitest";
import { computeEntitlements, type ActiveEntitlementRow } from "./compute";
import { CORE_FEATURE_KEYS, FEATURE_KEYS, isCoreFeature } from "./features";

const grant = (featureKey: string): ActiveEntitlementRow => ({ featureKey, effect: "grant" });
const revoke = (featureKey: string): ActiveEntitlementRow => ({ featureKey, effect: "revoke" });

const ADDON_KEYS = FEATURE_KEYS.filter((key) => !isCoreFeature(key));

describe("computeEntitlements — base", () => {
	it("sin filas: todas las core encendidas y ningún addon (arrancan apagados)", () => {
		const set = computeEntitlements([]);
		for (const key of CORE_FEATURE_KEYS) expect(set.has(key)).toBe(true);
		for (const key of ADDON_KEYS) expect(set.has(key)).toBe(false);
	});

	it("grant de una addon sin dependencias la enciende", () => {
		const set = computeEntitlements([grant("site.whatsapp_cta")]);
		expect(set.has("site.whatsapp_cta")).toBe(true);
	});

	it("grant de ambas la enciende junto con su dependencia", () => {
		const set = computeEntitlements([grant("site.whatsapp_cta"), grant("site.services")]);
		expect(set.has("site.whatsapp_cta")).toBe(true);
		expect(set.has("site.services")).toBe(true);
	});
});

describe("computeEntitlements — dependencias", () => {
	it("grant de site.services sin su dependencia queda apagada", () => {
		const set = computeEntitlements([grant("site.services")]);
		expect(set.has("site.services")).toBe(false);
	});

	it("revocar la dependencia apaga también a la dependiente (cadena)", () => {
		const set = computeEntitlements([
			grant("site.whatsapp_cta"),
			grant("site.services"),
			grant("site.venue_rentals"),
			revoke("site.whatsapp_cta"),
		]);
		expect(set.has("site.whatsapp_cta")).toBe(false);
		expect(set.has("site.services")).toBe(false);
		expect(set.has("site.venue_rentals")).toBe(false);
	});
});

describe("computeEntitlements — revoke", () => {
	it("grant + revoke de la misma key: gana el revoke, sin importar el orden", () => {
		const a = computeEntitlements([grant("site.whatsapp_cta"), revoke("site.whatsapp_cta")]);
		const b = computeEntitlements([revoke("site.whatsapp_cta"), grant("site.whatsapp_cta")]);
		expect(a.has("site.whatsapp_cta")).toBe(false);
		expect(b.has("site.whatsapp_cta")).toBe(false);
	});

	it("revocar una core no la apaga", () => {
		const set = computeEntitlements([revoke("core.registration"), revoke("core.match_sheet")]);
		expect(set.has("core.registration")).toBe(true);
		expect(set.has("core.match_sheet")).toBe(true);
	});
});

describe("computeEntitlements — datos sucios", () => {
	it("ignora keys desconocidas sin lanzar error", () => {
		const rows = [grant("site.legacy_thing"), revoke("nada.de.esto"), grant("")];
		expect(() => computeEntitlements(rows)).not.toThrow();
		expect(computeEntitlements(rows).list()).toEqual([...CORE_FEATURE_KEYS]);
	});

	it("ignora propiedades del prototipo como si fueran keys", () => {
		const set = computeEntitlements([grant("toString"), grant("constructor")]);
		expect(set.list()).toEqual([...CORE_FEATURE_KEYS]);
	});
});

describe("computeEntitlements — list()", () => {
	it("respeta el orden del catálogo y no trae duplicados", () => {
		const set = computeEntitlements([
			grant("site.services"),
			grant("site.whatsapp_cta"),
			grant("site.whatsapp_cta"),
		]);
		const list = set.list();
		expect(new Set(list).size).toBe(list.length);
		expect(list).toEqual(FEATURE_KEYS.filter((key) => set.has(key)));
	});

	it("el set es inmutable: no expone métodos de escritura", () => {
		const set = computeEntitlements([]);
		expect(Object.keys(set).sort()).toEqual(["has", "list"]);
	});

	it("no comparte estado entre llamadas", () => {
		const withGrant = computeEntitlements([grant("site.whatsapp_cta")]);
		const without = computeEntitlements([]);
		expect(withGrant.has("site.whatsapp_cta")).toBe(true);
		expect(without.has("site.whatsapp_cta")).toBe(false);
	});
});
