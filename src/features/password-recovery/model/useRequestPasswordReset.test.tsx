// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { createQueryWrapper } from "@/shared/test/react-query";
import * as apiClient from "@/shared/api/client";
import { useRequestPasswordReset } from "./useRequestPasswordReset";

vi.mock("@/shared/api/client");
const mockedApiFetch = vi.mocked(apiClient.apiFetch);

const notifySuccess = vi.fn();
const notifyError = vi.fn();
vi.mock("@/shared/lib/notify", () => ({
	notify: {
		success: (...a: unknown[]) => notifySuccess(...a),
		error: (...a: unknown[]) => notifyError(...a),
	},
}));

describe("useRequestPasswordReset", () => {
	beforeEach(() => vi.resetAllMocks());

	it("hace POST a /api/auth/forgot-password y muestra notify.success", async () => {
		mockedApiFetch.mockResolvedValue({ ok: true, data: { email: "org@ejemplo.com" } });
		const { wrapper } = createQueryWrapper();
		const { result } = renderHook(() => useRequestPasswordReset(), { wrapper });

		result.current.mutate({ email: "org@ejemplo.com" });

		await waitFor(() => expect(result.current.isSuccess).toBe(true));
		expect(mockedApiFetch).toHaveBeenCalledWith("/api/auth/forgot-password", {
			method: "POST",
			body: { email: "org@ejemplo.com" },
		});
		expect(result.current.data).toEqual({ email: "org@ejemplo.com" });
		expect(notifySuccess).toHaveBeenCalled();
	});

	it("muestra el error del backend con notify.error", async () => {
		mockedApiFetch.mockResolvedValue({ ok: false, error: "Escribe un correo válido" });
		const { wrapper } = createQueryWrapper();
		const { result } = renderHook(() => useRequestPasswordReset(), { wrapper });

		result.current.mutate({ email: "x" });

		await waitFor(() => expect(result.current.isError).toBe(true));
		expect(notifyError).toHaveBeenCalledWith("Escribe un correo válido");
	});
});
