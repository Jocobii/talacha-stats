import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { getSupportEmail } from "./support-email";
import { DEFAULT_SUPPORT_EMAIL } from "../constants";

describe("getSupportEmail", () => {
	const original = process.env.SUPPORT_EMAIL;

	beforeEach(() => {
		delete process.env.SUPPORT_EMAIL;
	});

	afterEach(() => {
		if (original === undefined) delete process.env.SUPPORT_EMAIL;
		else process.env.SUPPORT_EMAIL = original;
	});

	it("devuelve SUPPORT_EMAIL cuando está configurada", () => {
		process.env.SUPPORT_EMAIL = "support@talachastats.com";
		expect(getSupportEmail()).toBe("support@talachastats.com");
	});

	it("cae al correo por default cuando no está configurada", () => {
		expect(getSupportEmail()).toBe(DEFAULT_SUPPORT_EMAIL);
	});

	it("cae al default cuando SUPPORT_EMAIL está vacía o solo espacios", () => {
		process.env.SUPPORT_EMAIL = "   ";
		expect(getSupportEmail()).toBe(DEFAULT_SUPPORT_EMAIL);
	});
});
