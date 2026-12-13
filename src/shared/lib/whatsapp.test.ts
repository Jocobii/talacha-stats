import { describe, expect, it } from "vitest";
import { buildWhatsappUrl } from "./whatsapp";

describe("buildWhatsappUrl", () => {
	it("arma el link con el mensaje codificado", () => {
		expect(buildWhatsappUrl("526641234567", "Hola, quiero info & precios")).toBe(
			"https://wa.me/526641234567?text=Hola%2C%20quiero%20info%20%26%20precios",
		);
	});

	it("sin mensaje, link simple", () => {
		expect(buildWhatsappUrl("526641234567", "  ")).toBe("https://wa.me/526641234567");
	});

	it.each(["", "6641234567", "+526641234567", "52664123456"])("rechaza %s", (number) => {
		expect(buildWhatsappUrl(number, "hola")).toBeNull();
	});
});
