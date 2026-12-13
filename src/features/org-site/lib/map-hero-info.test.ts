import { describe, expect, it } from "vitest";
import { mapHeroInfo } from "./map-hero-info";
import { EMPTY_SITE_CONTACT } from "./site-contact";

describe("mapHeroInfo", () => {
	it("sin ningún dato → null", () => {
		expect(mapHeroInfo(EMPTY_SITE_CONTACT)).toBeNull();
	});

	it("solo con horario", () => {
		const info = mapHeroInfo({ ...EMPTY_SITE_CONTACT, businessHours: " Lun a Vie 9–18 " });
		expect(info).toEqual({ mapsHref: null, hours: "Lun a Vie 9–18", socials: [] });
	});

	it("ordena las redes como instagram, facebook, tiktok", () => {
		const info = mapHeroInfo({
			...EMPTY_SITE_CONTACT,
			tiktokUrl: "https://tiktok.com/@novofut",
			facebookUrl: "https://facebook.com/novofut",
			instagramUrl: "https://instagram.com/novofut",
		});
		expect(info?.socials.map((s) => s.kind)).toEqual(["instagram", "facebook", "tiktok"]);
	});

	it("descarta URLs que no son https o están rotas", () => {
		const info = mapHeroInfo({
			...EMPTY_SITE_CONTACT,
			mapsUrl: "http://maps.example.com/x",
			instagramUrl: "javascript:alert(1)",
			facebookUrl: "no es una url",
		});
		expect(info).toBeNull();
	});

	it("conserva el link de mapas válido", () => {
		const info = mapHeroInfo({ ...EMPTY_SITE_CONTACT, mapsUrl: "https://maps.app.goo.gl/abc" });
		expect(info?.mapsHref).toBe("https://maps.app.goo.gl/abc");
	});
});
