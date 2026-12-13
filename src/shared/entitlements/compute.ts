/**
 * shared/entitlements/compute.ts
 *
 * Cálculo PURO de los entitlements de una organización a partir de sus filas
 * VIGENTES (docs/ENTITLEMENTS-Y-PERMISOS.md §4). Cero DB, cero fechas: el
 * filtro de vigencia vive en la query (AGENTS.md §17), así que un trial vencido
 * simplemente ya no llega aquí.
 *
 * Orden: core → grants → revokes → dependencias (en cadena).
 */

import {
	CORE_FEATURE_KEYS,
	FEATURE_KEYS,
	getFeatureDependencies,
	isCoreFeature,
	isFeatureKey,
	type FeatureKey,
} from "./features";

export type EntitlementEffect = "grant" | "revoke";

/** Fila vigente. `featureKey` es string: la DB puede traer keys ya retiradas del catálogo. */
export type ActiveEntitlementRow = {
	featureKey: string;
	effect: EntitlementEffect;
};

/** Inmutable: se construye una vez y no expone métodos de escritura. */
export type EntitlementSet = {
	has(feature: FeatureKey): boolean;
	/** Habilitadas, en el orden del catálogo y sin duplicados. */
	list(): readonly FeatureKey[];
};

/** Keys válidas con el efecto pedido; las desconocidas se ignoran sin error. */
function keysWithEffect(
	rows: readonly ActiveEntitlementRow[],
	effect: EntitlementEffect,
): FeatureKey[] {
	return rows.flatMap((row) =>
		row.effect === effect && isFeatureKey(row.featureKey) ? [row.featureKey] : [],
	);
}

function hasAllDependencies(key: FeatureKey, enabled: ReadonlySet<string>): boolean {
	return getFeatureDependencies(key).every((dep) => enabled.has(dep));
}

/** Quita lo que perdió una dependencia; repite hasta estabilizar (las cadenas se propagan). */
function dropUnsatisfied(enabled: Set<FeatureKey>): void {
	let changed = true;
	while (changed) {
		const broken = [...enabled].filter((key) => !hasAllDependencies(key, enabled));
		broken.forEach((key) => enabled.delete(key));
		changed = broken.length > 0;
	}
}

function toEntitlementSet(enabled: ReadonlySet<FeatureKey>): EntitlementSet {
	const ordered = FEATURE_KEYS.filter((key) => enabled.has(key));
	return {
		has: (feature) => enabled.has(feature),
		list: () => ordered,
	};
}

export function computeEntitlements(rows: readonly ActiveEntitlementRow[]): EntitlementSet {
	const enabled = new Set<FeatureKey>(CORE_FEATURE_KEYS);
	keysWithEffect(rows, "grant").forEach((key) => enabled.add(key));
	// El revoke gana sobre el grant de la misma key, pero nunca quita una core.
	keysWithEffect(rows, "revoke")
		.filter((key) => !isCoreFeature(key))
		.forEach((key) => enabled.delete(key));
	dropUnsatisfied(enabled);
	return toEntitlementSet(enabled);
}
