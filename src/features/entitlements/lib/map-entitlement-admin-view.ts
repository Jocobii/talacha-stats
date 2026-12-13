/**
 * features/entitlements/lib/map-entitlement-admin-view.ts
 *
 * Mapper puro DTO → ViewModel (§19) para la sección "Módulos" del owner.
 *
 * IMPORTANTE: `status` se calcula en memoria SOLO para mostrarlo. La
 * autorización nunca usa este campo: usa getOrgEntitlements, que filtra la
 * vigencia en la query (§17).
 */

import type { EntitlementEffectValue, EntitlementSource } from "@/db/schema";
import type { OrgEntitlementRowDto } from "@/entities/entitlement";
import {
	CORE_FEATURE_KEYS,
	FEATURES,
	FEATURE_KEYS,
	getFeatureDependencies,
	isFeatureKey,
	type EntitlementSet,
	type FeatureCategory,
	type FeatureKey,
} from "@/shared/entitlements";

export type EntitlementRowStatus =
	| "active" // efectivo hoy
	| "scheduled" // grant con startsAt futuro
	| "expired" // grant con endsAt pasado
	| "revoked" // effect = revoke
	| "blocked" // grant vigente pero apagado por dependencia faltante
	| "off"; // sin fila

export type EntitlementAdminItem = {
	featureKey: FeatureKey;
	label: string;
	description: string;
	category: FeatureCategory;
	status: EntitlementRowStatus;
	source: EntitlementSource | null;
	effect: EntitlementEffectValue | null;
	endsAtLabel: string | null;
	/** "YYYY-MM-DD" en America/Tijuana, para precargar el input de fecha al editar. */
	endsAtDate: string | null;
	note: string | null;
	missingDependencies: string[];
	/** Hay fila en DB (habilita Editar / Quitar). */
	hasRow: boolean;
};

export type EntitlementAdminView = {
	addons: EntitlementAdminItem[];
	coreLabels: string[];
};

type MapInput = { rows: OrgEntitlementRowDto[]; effective: EntitlementSet; now: Date };

const DATE_FORMAT = new Intl.DateTimeFormat("es-MX", {
	day: "numeric",
	month: "short",
	year: "numeric",
	timeZone: "America/Tijuana",
});

const DATE_INPUT_FORMAT = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Tijuana" });

function formatEndsAtDate(endsAt: Date | null): string | null {
	return endsAt ? DATE_INPUT_FORMAT.format(endsAt) : null;
}

function formatEndsAt(endsAt: Date | null): string | null {
	return endsAt ? `vence ${DATE_FORMAT.format(endsAt)}` : null;
}

function missingDependencyLabels(key: FeatureKey, effective: EntitlementSet): string[] {
	return getFeatureDependencies(key)
		.filter((dep) => !isFeatureKey(dep) || !effective.has(dep))
		.map((dep) => (isFeatureKey(dep) ? FEATURES[dep].label : dep));
}

function resolveStatus(
	row: OrgEntitlementRowDto | undefined,
	active: boolean,
	now: Date,
): EntitlementRowStatus {
	if (!row) return "off";
	if (row.effect === "revoke") return "revoked";
	if (row.startsAt > now) return "scheduled";
	if (row.endsAt && row.endsAt <= now) return "expired";
	return active ? "active" : "blocked";
}

function toItem(key: FeatureKey, row: OrgEntitlementRowDto | undefined, input: MapInput) {
	const def = FEATURES[key];
	const status = resolveStatus(row, input.effective.has(key), input.now);
	return {
		featureKey: key,
		label: def.label,
		description: def.description,
		category: def.category,
		status,
		source: row?.source ?? null,
		effect: row?.effect ?? null,
		endsAtLabel: row ? formatEndsAt(row.endsAt) : null,
		endsAtDate: row ? formatEndsAtDate(row.endsAt) : null,
		note: row?.note ?? null,
		missingDependencies: status === "blocked" ? missingDependencyLabels(key, input.effective) : [],
		hasRow: Boolean(row),
	} satisfies EntitlementAdminItem;
}

export function mapEntitlementAdminView(input: MapInput): EntitlementAdminView {
	const byKey = new Map(input.rows.map((row) => [row.featureKey, row]));
	const addons = FEATURE_KEYS.filter((key) => FEATURES[key].tier === "addon").map((key) =>
		toItem(key, byKey.get(key), input),
	);
	return { addons, coreLabels: CORE_FEATURE_KEYS.map((key) => FEATURES[key].label) };
}
