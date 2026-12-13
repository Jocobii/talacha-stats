import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./resolve", () => ({ getOrgEntitlements: vi.fn() }));

import { computeEntitlements } from "@/shared/entitlements";
import { hasFeature, requireFeature } from "./guards";
import { getOrgEntitlements } from "./resolve";

const resolve = vi.mocked(getOrgEntitlements);

describe("guards de entitlements", () => {
	beforeEach(() => {
		resolve.mockReset();
	});

	it("feature habilitada → ok", async () => {
		resolve.mockResolvedValue(
			computeEntitlements([{ featureKey: "site.whatsapp_cta", effect: "grant" }]),
		);
		expect(await requireFeature("o", "site.whatsapp_cta")).toEqual({ ok: true });
	});

	it("feature no habilitada → FEATURE_NOT_ENTITLED con mensaje", async () => {
		resolve.mockResolvedValue(computeEntitlements([]));
		const gate = await requireFeature("o", "site.whatsapp_cta");
		expect(gate.ok).toBe(false);
		if (!gate.ok) {
			expect(gate.code).toBe("FEATURE_NOT_ENTITLED");
			expect(gate.message.length).toBeGreaterThan(0);
		}
	});

	it("una core siempre pasa, aun sin filas", async () => {
		resolve.mockResolvedValue(computeEntitlements([]));
		expect((await requireFeature("o", "core.standings")).ok).toBe(true);
	});

	it("hasFeature coincide con requireFeature().ok", async () => {
		resolve.mockResolvedValue(computeEntitlements([]));
		expect(await hasFeature("o", "site.services")).toBe(false);
		expect(await hasFeature("o", "core.standings")).toBe(true);
	});

	it("si el resolvedor rechaza, los guards propagan (no abren acceso)", async () => {
		resolve.mockRejectedValue(new Error("db down"));
		await expect(requireFeature("o", "core.standings")).rejects.toThrow("db down");
		await expect(hasFeature("o", "core.standings")).rejects.toThrow("db down");
	});
});
