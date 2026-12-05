// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { createQueryWrapper } from "@/shared/test/react-query";
import * as apiClient from "@/shared/api/client";
import { useSendSupportRequest } from "./useSendSupportRequest";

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

const input = { topic: "general" as const, message: "Mensaje de prueba largo", fromPath: "/admin" };

describe("useSendSupportRequest", () => {
	beforeEach(() => {
		vi.resetAllMocks();
	});

	it("hace POST a /api/support y muestra notify.success", async () => {
		mockedApiFetch.mockResolvedValue({ ok: true, data: { sent: true } });

		const { wrapper } = createQueryWrapper();
		const { result } = renderHook(() => useSendSupportRequest(), { wrapper });
		result.current.mutate(input);

		await waitFor(() => expect(result.current.isSuccess).toBe(true));
		expect(mockedApiFetch).toHaveBeenCalledWith("/api/support", { method: "POST", body: input });
		expect(notifySuccess).toHaveBeenCalled();
	});

	it("muestra el error del backend con notify.error", async () => {
		mockedApiFetch.mockResolvedValue({ ok: false, error: "Enviaste varios mensajes seguidos" });

		const { wrapper } = createQueryWrapper();
		const { result } = renderHook(() => useSendSupportRequest(), { wrapper });
		result.current.mutate(input);

		await waitFor(() => expect(result.current.isError).toBe(true));
		expect(notifyError).toHaveBeenCalledWith("Enviaste varios mensajes seguidos");
	});
});
