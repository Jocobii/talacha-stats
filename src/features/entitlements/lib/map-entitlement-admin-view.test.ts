import { describe, expect, it } from "vitest";
import type { OrgEntitlementRowDto } from "@/entities/entitlement";
import { CORE_FEATURE_KEYS, computeEntitlements, FEATURES } from "@/shared/entitlements";
import { mapEntitlementAdminView } from "./map-entitlement-admin-view";

const NOW = new Date("2027-01-10T12:00:00Z");
const DAY = 86_400_000;

function row(overrides: Partial<OrgEntitlementRowDto>): OrgEntitlementRowDto {
	return {
		featureKey: "site.whatsapp_cta",
		effect: "grant",
		source: "manual",
		startsAt: new Date(NOW.getTime() - DAY),
		endsAt: null,
		note: null,
		updatedAt: NOW,
		...overrides,
	};
}

/** Efectivo = lo que el resolvedor devolvería con las filas VIGENTES. */
function view(rows: OrgEntitlementRowDto[]) {
	const active = rows.filter((r) => r.startsAt <= NOW && (!r.endsAt || r.endsAt > NOW));
	const effective = computeEntitlements(active);
	return mapEntitlementAdminView({ rows, effective, now: NOW });
}

const statusOf = (v: ReturnType<typeof view>, key: string) =>
	v.addons.find((a) => a.featureKey === key)?.status;

describe("mapEntitlementAdminView", () => {
	it("sin filas: todos los addons off y coreLabels completo", () => {
		const v = view([]);
		expect(v.addons.every((a) => a.status === "off" && !a.hasRow)).toBe(true);
		expect(v.coreLabels).toHaveLength(CORE_FEATURE_KEYS.length);
	});

	it("grant vigente y efectivo → active", () => {
		expect(statusOf(view([row({})]), "site.whatsapp_cta")).toBe("active");
	});

	it("grant sin su dependencia → blocked con missingDependencies", () => {
		const v = view([row({ featureKey: "site.services" })]);
		const item = v.addons.find((a) => a.featureKey === "site.services");
		expect(item?.status).toBe("blocked");
		expect(item?.missingDependencies).toEqual([FEATURES["site.whatsapp_cta"].label]);
	});

	it("startsAt futuro → scheduled; endsAt pasado → expired", () => {
		const scheduled = row({ startsAt: new Date(NOW.getTime() + DAY) });
		const expired = row({
			featureKey: "site.venue_rentals",
			startsAt: new Date(NOW.getTime() - 10 * DAY),
			endsAt: new Date(NOW.getTime() - DAY),
		});
		const v = view([scheduled, expired]);
		expect(statusOf(v, "site.whatsapp_cta")).toBe("scheduled");
		expect(statusOf(v, "site.venue_rentals")).toBe("expired");
	});

	it("effect revoke → revoked", () => {
		expect(statusOf(view([row({ effect: "revoke" })]), "site.whatsapp_cta")).toBe("revoked");
	});

	it("fila con key fuera del catálogo: no aparece y no truena", () => {
		const v = view([row({ featureKey: "site.retirada" })]);
		expect(v.addons.some((a) => a.featureKey === ("site.retirada" as never))).toBe(false);
	});

	it("mantiene el orden del catálogo y formatea el vencimiento", () => {
		const v = view([row({ endsAt: new Date("2027-01-31T20:00:00Z") })]);
		expect(v.addons.map((a) => a.featureKey)).toEqual([
			"site.whatsapp_cta",
			"site.services",
			"site.venue_rentals",
		]);
		expect(v.addons[0]?.endsAtLabel).toMatch(/^vence .*2027$/);
	});
});
