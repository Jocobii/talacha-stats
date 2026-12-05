// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useCopySupportEmail } from "./useCopySupportEmail";

const notifySuccess = vi.fn();
const notifyError = vi.fn();

vi.mock("@/shared/lib/notify", () => ({
	notify: {
		success: (...args: unknown[]) => notifySuccess(...args),
		error: (...args: unknown[]) => notifyError(...args),
	},
}));

describe("useCopySupportEmail", () => {
	beforeEach(() => {
		notifySuccess.mockReset();
		notifyError.mockReset();
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it("copia el correo y muestra notify.success", async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		vi.stubGlobal("navigator", { clipboard: { writeText } });

		const { result } = renderHook(() => useCopySupportEmail("support@talachastats.com"));

		await act(async () => {
			await result.current.copy();
		});

		expect(writeText).toHaveBeenCalledWith("support@talachastats.com");
		expect(notifySuccess).toHaveBeenCalledWith("Correo copiado");
		expect(result.current.copied).toBe(true);
	});

	it("muestra notify.error cuando el portapapeles falla", async () => {
		const writeText = vi.fn().mockRejectedValue(new Error("denied"));
		vi.stubGlobal("navigator", { clipboard: { writeText } });

		const { result } = renderHook(() => useCopySupportEmail("support@talachastats.com"));

		await act(async () => {
			await result.current.copy();
		});

		expect(notifyError).toHaveBeenCalledWith("No se pudo copiar el correo");
		expect(result.current.copied).toBe(false);
	});

	it("vuelve a copied=false después de un rato", async () => {
		vi.useFakeTimers();
		const writeText = vi.fn().mockResolvedValue(undefined);
		vi.stubGlobal("navigator", { clipboard: { writeText } });

		const { result } = renderHook(() => useCopySupportEmail("support@talachastats.com"));

		await act(async () => {
			await result.current.copy();
		});
		expect(result.current.copied).toBe(true);

		act(() => {
			vi.advanceTimersByTime(2300);
		});
		expect(result.current.copied).toBe(false);

		vi.useRealTimers();
	});
});
