import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
	notFound: vi.fn(() => {
		throw new Error("NEXT_NOT_FOUND");
	}),
}));
vi.mock("./resolve", () => ({ getOrgEntitlements: vi.fn() }));

import { notFound } from "next/navigation";
import { computeEntitlements } from "@/shared/entitlements";
import { requireOrgFeatureOrNotFound } from "./guards";
import { getOrgEntitlements } from "./resolve";

describe("requireOrgFeatureOrNotFound", () => {
	beforeEach(() => {
		vi.mocked(notFound).mockClear();
		vi.mocked(getOrgEntitlements).mockResolvedValue(computeEntitlements([]));
	});

	it("sin la feature → notFound()", async () => {
		await expect(requireOrgFeatureOrNotFound("o", "site.services")).rejects.toThrow(
			"NEXT_NOT_FOUND",
		);
		expect(notFound).toHaveBeenCalledOnce();
	});

	it("con la feature → no llama notFound()", async () => {
		vi.mocked(getOrgEntitlements).mockResolvedValue(
			computeEntitlements([{ featureKey: "site.whatsapp_cta", effect: "grant" }]),
		);
		await requireOrgFeatureOrNotFound("o", "site.whatsapp_cta");
		expect(notFound).not.toHaveBeenCalled();
	});

	it("una core nunca llama notFound()", async () => {
		await requireOrgFeatureOrNotFound("o", "core.standings");
		expect(notFound).not.toHaveBeenCalled();
	});
});
