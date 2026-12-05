import { describe, it, expect } from "vitest";
import { isOrgSiteV2 } from "./is-org-site-v2";

describe("isOrgSiteV2", () => {
	it("false sin ?v=2 y slug fuera de la lista de rollout", () => {
		expect(isOrgSiteV2("fut7-nueva-tijuana", {})).toBe(false);
	});

	it("true con ?v=2 en la URL, para cualquier slug", () => {
		expect(isOrgSiteV2("fut7-nueva-tijuana", { v: "2" })).toBe(true);
	});

	it("false si el query param trae otro valor", () => {
		expect(isOrgSiteV2("fut7-nueva-tijuana", { v: "1" })).toBe(false);
	});

	it("true si ?v=2 llega como arreglo (Next lo permite con params repetidos)", () => {
		expect(isOrgSiteV2("fut7-nueva-tijuana", { v: ["1", "2"] })).toBe(true);
	});

	it("false si el arreglo no incluye '2'", () => {
		expect(isOrgSiteV2("fut7-nueva-tijuana", { v: ["1", "3"] })).toBe(false);
	});
});
