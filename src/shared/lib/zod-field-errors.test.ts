import { describe, expect, it } from "vitest";
import { z } from "zod";
import { collectZodFieldErrors } from "./zod-field-errors";

describe("collectZodFieldErrors", () => {
	const schema = z.object({ a: z.string().min(2, "a corto"), b: z.string().min(3, "b corto") });

	it("devuelve un mensaje por campo con error", () => {
		const result = schema.safeParse({ a: "x", b: "y" });
		expect(result.success).toBe(false);
		if (!result.success) {
			expect(collectZodFieldErrors<"a" | "b">(result.error)).toEqual({
				a: "a corto",
				b: "b corto",
			});
		}
	});

	it("conserva el primer mensaje cuando un campo falla varias veces", () => {
		const strict = z.object({ a: z.string().min(5, "primero").regex(/^\d+$/, "segundo") });
		const result = strict.safeParse({ a: "ab" });
		if (!result.success) expect(collectZodFieldErrors<"a">(result.error).a).toBe("primero");
	});
});
