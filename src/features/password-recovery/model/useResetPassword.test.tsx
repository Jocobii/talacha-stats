// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { createQueryWrapper } from "@/shared/test/react-query";
import * as apiClient from "@/shared/api/client";
import { useResetPassword } from "./useResetPassword";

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

describe("useResetPassword", () => {
	beforeEach(() => vi.resetAllMocks());

	it("manda solo la contraseña (el token va en cookie) y notifica éxito", async () => {
		mockedApiFetch.mockResolvedValue({ ok: true, data: { redirect: "/admin" } });
		const { wrapper } = createQueryWrapper();
		const { result } = renderHook(() => useResetPassword(), { wrapper });

		result.current.mutate({ password: "Secreta123" });

		await waitFor(() => expect(result.current.isSuccess).toBe(true));
		expect(mockedApiFetch).toHaveBeenCalledWith("/api/auth/reset-password", {
			method: "POST",
			body: { password: "Secreta123" },
		});
		expect(notifySuccess).toHaveBeenCalled();
	});

	it("enlace vencido: muestra el mensaje del backend", async () => {
		mockedApiFetch.mockResolvedValue({ ok: false, error: "El enlace ya no es válido" });
		const { wrapper } = createQueryWrapper();
		const { result } = renderHook(() => useResetPassword(), { wrapper });

		result.current.mutate({ password: "Secreta123" });

		await waitFor(() => expect(result.current.isError).toBe(true));
		expect(notifyError).toHaveBeenCalledWith("El enlace ya no es válido");
	});
});
