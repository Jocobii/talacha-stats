import { describe, expect, it } from "vitest";
import { ContactFormSchema } from "../model/contact-schema";
import { collectFieldErrors } from "./collect-field-errors";
import { EMPTY_CONTACT_FORM } from "./map-contact-form";

describe("collectFieldErrors", () => {
	it("un mensaje por campo con error", () => {
		const result = ContactFormSchema.safeParse({
			...EMPTY_CONTACT_FORM,
			whatsapp: "12",
			email: "x",
		});
		expect(result.success).toBe(false);
		if (!result.success) {
			const errors = collectFieldErrors(result.error);
			expect(Object.keys(errors).sort()).toEqual(["email", "whatsapp"]);
		}
	});
});
