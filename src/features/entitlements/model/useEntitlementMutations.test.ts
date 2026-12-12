// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
vi.mock("@/shared/api/client", () => ({ apiFetch: vi.fn() }));
vi.mock("@/shared/lib/notify", () => ({ notify: { success: vi.fn(), error: vi.fn() } }));

import { apiFetch } from "@/shared/api/client";
import { notify } from "@/shared/lib/notify";
import { useEntitlementMutations } from "./useEntitlementMutations";

const body = { effect: "grant", source: "pilot", endsAt: null, note: null } as const;

describe("useEntitlementMutations", () => {
	beforeEach(() => vi.clearAllMocks());

	it("éxito: notify.success + router.refresh y devuelve true", async () => {
		vi.mocked(apiFetch).mockResolvedValueOnce({ ok: true, data: { ok: true } });
		const { result } = renderHook(() => useEntitlementMutations("org-1"));
		let done = false;
		await act(async () => {
			done = await result.current.save("site.services", body);
		});
		expect(done).toBe(true);
		expect(apiFetch).toHaveBeenCalledWith(
			"/api/organizations/org-1/entitlements/site.services",
			expect.objectContaining({ method: "PUT" }),
		);
		expect(notify.success).toHaveBeenCalled();
		expect(refresh).toHaveBeenCalledOnce();
	});

	it("error del backend: notify.error y NO refresca", async () => {
		vi.mocked(apiFetch).mockResolvedValueOnce({ ok: false, error: "Sin permiso" });
		const { result } = renderHook(() => useEntitlementMutations("org-1"));
		await act(async () => {
			await result.current.remove("site.services");
		});
		expect(notify.error).toHaveBeenCalledWith("Sin permiso");
		expect(refresh).not.toHaveBeenCalled();
	});
});
