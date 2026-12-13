import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("react", () => ({ cache: <T>(fn: T) => fn }));
vi.mock("@/entities/entitlement", () => ({ loadActiveEntitlementRows: vi.fn() }));

import { loadActiveEntitlementRows } from "@/entities/entitlement";
import { CORE_FEATURE_KEYS } from "@/shared/entitlements";
import { getOrgEntitlements } from "./resolve";

const loadRows = vi.mocked(loadActiveEntitlementRows);

describe("getOrgEntitlements", () => {
	beforeEach(() => {
		loadRows.mockReset();
	});

	it("sin filas: todas las core y ningún addon", async () => {
		loadRows.mockResolvedValue([]);
		const set = await getOrgEntitlements("org-1");
		expect([...set.list()].sort()).toEqual([...CORE_FEATURE_KEYS].sort());
		expect(set.has("site.whatsapp_cta")).toBe(false);
	});

	it("un grant vigente habilita el addon", async () => {
		loadRows.mockResolvedValue([{ featureKey: "site.whatsapp_cta", effect: "grant" }]);
		const set = await getOrgEntitlements("org-1");
		expect(set.has("site.whatsapp_cta")).toBe(true);
	});

	it("consulta con el organizationId y una fecha", async () => {
		loadRows.mockResolvedValue([]);
		await getOrgEntitlements("org-xyz");
		expect(loadRows).toHaveBeenCalledWith("org-xyz", expect.any(Date));
	});

	it("fail-closed: si la query lanza, rechaza", async () => {
		loadRows.mockRejectedValue(new Error("db down"));
		await expect(getOrgEntitlements("org-1")).rejects.toThrow("db down");
	});
});
