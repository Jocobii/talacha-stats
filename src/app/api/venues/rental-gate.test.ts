import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/features/entitlements", () => ({ requireFeature: vi.fn() }));

import { requireFeature } from "@/features/entitlements";
import { FEATURE_NOT_ENTITLED_CODE } from "@/shared/entitlements";
import { rejectRentalWrite } from "./rental-gate";

const gate = vi.mocked(requireFeature);

describe("rejectRentalWrite", () => {
	beforeEach(() => {
		vi.resetAllMocks();
		gate.mockResolvedValue({ ok: true });
	});

	it("sin campos de renta no consulta el módulo (core.venues sigue libre)", async () => {
		expect(await rejectRentalWrite("org-1", { name: "Cancha 1" })).toBeNull();
		expect(gate).not.toHaveBeenCalled();
	});

	it("con campos de renta y módulo habilitado → autorizado", async () => {
		expect(await rejectRentalWrite("org-1", { isRentable: true })).toBeNull();
		expect(gate).toHaveBeenCalledWith("org-1", "site.venue_rentals");
	});

	it("con campos de renta y sin módulo → 403 FEATURE_NOT_ENTITLED", async () => {
		gate.mockResolvedValue({
			ok: false,
			code: FEATURE_NOT_ENTITLED_CODE,
			message: "No disponible",
		});
		const res = await rejectRentalWrite("org-1", { pricePerHour: 600 });
		expect(res?.status).toBe(403);
		expect((await res!.json()).code).toBe(FEATURE_NOT_ENTITLED_CODE);
	});

	it("limpiar el precio (null) también cuenta como escritura de renta", async () => {
		gate.mockResolvedValue({
			ok: false,
			code: FEATURE_NOT_ENTITLED_CODE,
			message: "No disponible",
		});
		expect((await rejectRentalWrite("org-1", { pricePerHour: null }))?.status).toBe(403);
	});
});
