import { afterEach, describe, expect, it, vi } from "vitest";
import { apiFetch } from "./client";

function mockResponse(status: number, body: unknown) {
	vi.stubGlobal(
		"fetch",
		vi.fn().mockResolvedValue({ ok: status < 400, status, json: async () => body }),
	);
}

describe("apiFetch — code de error", () => {
	afterEach(() => vi.unstubAllGlobals());

	it("copia `code` cuando el backend lo manda como string", async () => {
		mockResponse(403, { ok: false, error: "No", code: "FEATURE_NOT_ENTITLED" });
		expect(await apiFetch("/x")).toEqual({
			ok: false,
			error: "No",
			code: "FEATURE_NOT_ENTITLED",
		});
	});

	it("sin `code`, el resultado no lo trae", async () => {
		mockResponse(400, { ok: false, error: "Mal" });
		const result = await apiFetch("/x");
		expect(result).toEqual({ ok: false, error: "Mal" });
		expect("code" in result).toBe(false);
	});

	it("ignora un `code` que no es string", async () => {
		mockResponse(400, { ok: false, error: "Mal", code: 42 });
		expect("code" in (await apiFetch("/x"))).toBe(false);
	});

	it("éxito: devuelve data", async () => {
		mockResponse(200, { ok: true, data: { a: 1 } });
		expect(await apiFetch("/x")).toEqual({ ok: true, data: { a: 1 } });
	});
});
