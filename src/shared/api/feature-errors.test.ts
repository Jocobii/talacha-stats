import { describe, expect, it } from "vitest";
import { isFeatureNotEntitled } from "./feature-errors";

describe("isFeatureNotEntitled", () => {
	it("true solo con el código FEATURE_NOT_ENTITLED", () => {
		expect(isFeatureNotEntitled({ ok: false, error: "x", code: "FEATURE_NOT_ENTITLED" })).toBe(
			true,
		);
	});

	it("false con otro código, sin código o en éxito", () => {
		expect(isFeatureNotEntitled({ ok: false, error: "x", code: "OTRO" })).toBe(false);
		expect(isFeatureNotEntitled({ ok: false, error: "x" })).toBe(false);
		expect(isFeatureNotEntitled({ ok: true, data: 1 })).toBe(false);
	});
});
