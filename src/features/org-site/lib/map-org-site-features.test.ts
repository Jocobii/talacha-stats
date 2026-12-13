import { describe, expect, it } from "vitest";
import { mapOrgSiteFeatures } from "./map-org-site-features";

const fake = (keys: string[]) => ({ has: (key: string) => keys.includes(key) }) as never;

describe("mapOrgSiteFeatures", () => {
	it("sin grants, todo false", () => {
		expect(mapOrgSiteFeatures(fake([]))).toEqual({
			whatsappCta: false,
			services: false,
			venueRentals: false,
		});
	});

	it("cada flag refleja su key", () => {
		expect(mapOrgSiteFeatures(fake(["site.services"]))).toEqual({
			whatsappCta: false,
			services: true,
			venueRentals: false,
		});
		expect(mapOrgSiteFeatures(fake(["site.whatsapp_cta", "site.venue_rentals"]))).toEqual({
			whatsappCta: true,
			services: false,
			venueRentals: true,
		});
	});
});
