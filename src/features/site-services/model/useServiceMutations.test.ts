// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";

const { refresh, apiFetch, notify } = vi.hoisted(() => ({
	refresh: vi.fn(),
	apiFetch: vi.fn(),
	notify: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
vi.mock("@/shared/api/client", () => ({ apiFetch }));
vi.mock("@/shared/lib/notify", () => ({ notify }));

import { FEATURE_NOT_ENTITLED_CODE } from "@/shared/entitlements";
import type { ServiceFormValues } from "../types";
import { useServiceMutations } from "./useServiceMutations";

const FORM: ServiceFormValues = {
	title: "Escuelita",
	description: "",
	icon: "graduation",
	priceLabel: "",
	isActive: true,
};

describe("useServiceMutations", () => {
	beforeEach(() => vi.resetAllMocks());

	it("éxito: avisa y vuelve a pedir los datos al servidor", async () => {
		apiFetch.mockResolvedValue({ ok: true, data: { id: "s1" } });
		const { result } = renderHook(() => useServiceMutations("org-1"));
		let ok = false;
		await act(async () => {
			ok = await result.current.create(FORM);
		});
		expect(ok).toBe(true);
		expect(apiFetch).toHaveBeenCalledWith("/api/organizations/org-1/services", {
			method: "POST",
			body: FORM,
		});
		expect(notify.success).toHaveBeenCalled();
		expect(refresh).toHaveBeenCalledTimes(1);
	});

	it("error normal: avisa y NO refresca", async () => {
		apiFetch.mockResolvedValue({ ok: false, error: "Máximo 12" });
		const { result } = renderHook(() => useServiceMutations("org-1"));
		await act(async () => {
			await result.current.update("s1", FORM);
		});
		expect(notify.error).toHaveBeenCalledWith("Máximo 12");
		expect(refresh).not.toHaveBeenCalled();
	});

	it("módulo ya no habilitado: avisa y refresca para que la pestaña desaparezca", async () => {
		apiFetch.mockResolvedValue({
			ok: false,
			error: "No disponible",
			code: FEATURE_NOT_ENTITLED_CODE,
		});
		const { result } = renderHook(() => useServiceMutations("org-1"));
		await act(async () => {
			await result.current.remove("s1");
		});
		expect(refresh).toHaveBeenCalledTimes(1);
		expect(notify.error).toHaveBeenCalledWith("No disponible");
	});

	it("error de red: no truena y devuelve false", async () => {
		const spy = vi.spyOn(console, "error").mockImplementation(() => {});
		apiFetch.mockRejectedValue(new Error("offline"));
		const { result } = renderHook(() => useServiceMutations("org-1"));
		let ok = true;
		await act(async () => {
			ok = await result.current.remove("s1");
		});
		expect(ok).toBe(false);
		spy.mockRestore();
	});
});
