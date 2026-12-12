/**
 * Guardia de curaduría del catálogo: agregar una feature mal formada
 * (key inválida, dependencia inexistente, ciclo, core que depende de addon)
 * rompe CI, no producción.
 */
import { describe, expect, it } from "vitest";
import {
	CORE_FEATURE_KEYS,
	FEATURES,
	FEATURE_KEYS,
	getFeatureDependencies,
	isCoreFeature,
	isFeatureKey,
	type FeatureKey,
} from "./features";

const KEY_FORMAT = /^[a-z]+(\.[a-z_]+)+$/;

function hasCycle(start: FeatureKey): boolean {
	const visiting = new Set<string>();
	const visit = (key: string): boolean => {
		if (visiting.has(key)) return true;
		visiting.add(key);
		const deps = isFeatureKey(key) ? getFeatureDependencies(key) : [];
		const found = deps.some(visit);
		visiting.delete(key);
		return found;
	};
	return visit(start);
}

describe("catálogo de features", () => {
	it.each(FEATURE_KEYS)("%s: key con formato dominio.capacidad", (key) => {
		expect(key).toMatch(KEY_FORMAT);
	});

	it.each(FEATURE_KEYS)("%s: el prefijo y el tier no se contradicen", (key) => {
		if (key.startsWith("core.")) expect(FEATURES[key].tier).toBe("core");
		if (key.startsWith("site.")) expect(FEATURES[key].tier).toBe("addon");
	});

	it.each(FEATURE_KEYS)("%s: toda dependencia existe en el catálogo", (key) => {
		for (const dep of getFeatureDependencies(key)) {
			expect(isFeatureKey(dep)).toBe(true);
		}
	});

	it.each(FEATURE_KEYS)("%s: sin dependencias circulares", (key) => {
		expect(hasCycle(key)).toBe(false);
	});

	it.each(FEATURE_KEYS)("%s: una core nunca depende de un addon", (key) => {
		if (!isCoreFeature(key)) return;
		for (const dep of getFeatureDependencies(key)) {
			expect(isFeatureKey(dep) && isCoreFeature(dep)).toBe(true);
		}
	});

	it("CORE_FEATURE_KEYS contiene exactamente las de tier core", () => {
		const expected = FEATURE_KEYS.filter((key) => FEATURES[key].tier === "core");
		expect([...CORE_FEATURE_KEYS]).toEqual(expected);
		expect(CORE_FEATURE_KEYS.length).toBeGreaterThan(0);
	});
});

describe("isFeatureKey", () => {
	it("acepta keys del catálogo", () => {
		expect(isFeatureKey("site.services")).toBe(true);
		expect(isFeatureKey("core.registration")).toBe(true);
	});

	it("rechaza keys desconocidas y cadenas vacías", () => {
		expect(isFeatureKey("site.nope")).toBe(false);
		expect(isFeatureKey("")).toBe(false);
	});

	it("rechaza propiedades heredadas del prototipo", () => {
		expect(isFeatureKey("toString")).toBe(false);
		expect(isFeatureKey("constructor")).toBe(false);
	});
});

describe("getFeatureDependencies", () => {
	it("devuelve las dependencias declaradas", () => {
		expect(getFeatureDependencies("site.services")).toEqual(["site.whatsapp_cta"]);
	});

	it("devuelve vacío si no declara ninguna", () => {
		expect(getFeatureDependencies("site.whatsapp_cta")).toEqual([]);
	});
});
