import { describe, it, expect } from "vitest";
import { createRateLimiter } from "./support-rate-limit";

describe("createRateLimiter", () => {
	it("permite hasta maxRequests dentro de la ventana", () => {
		const check = createRateLimiter({ maxRequests: 2, windowMs: 1000 });
		expect(check("u1", 0).allowed).toBe(true);
		expect(check("u1", 100).allowed).toBe(true);
		expect(check("u1", 200).allowed).toBe(false);
	});

	it("devuelve cuánto falta para volver a intentar", () => {
		const check = createRateLimiter({ maxRequests: 1, windowMs: 1000 });
		check("u1", 0);
		const result = check("u1", 300);
		expect(result).toEqual({ allowed: false, retryAfterMs: 700 });
	});

	it("libera el cupo cuando pasa la ventana", () => {
		const check = createRateLimiter({ maxRequests: 1, windowMs: 1000 });
		check("u1", 0);
		expect(check("u1", 1001).allowed).toBe(true);
	});

	it("cuenta por usuario de forma independiente", () => {
		const check = createRateLimiter({ maxRequests: 1, windowMs: 1000 });
		check("u1", 0);
		expect(check("u2", 10).allowed).toBe(true);
	});
});
