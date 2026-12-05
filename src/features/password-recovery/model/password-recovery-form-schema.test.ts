import { describe, it, expect } from "vitest";
import {
	ForgotPasswordSchema,
	ResetPasswordFormSchema,
	ResetPasswordSchema,
} from "./password-recovery-form-schema";

describe("ForgotPasswordSchema", () => {
	it("normaliza el correo (trim + minúsculas)", () => {
		const result = ForgotPasswordSchema.safeParse({ email: "  Org@Ejemplo.COM " });
		expect(result.data?.email).toBe("org@ejemplo.com");
	});

	it("rechaza un correo inválido o vacío", () => {
		expect(ForgotPasswordSchema.safeParse({ email: "no-es-correo" }).success).toBe(false);
		expect(ForgotPasswordSchema.safeParse({ email: "" }).success).toBe(false);
		expect(ForgotPasswordSchema.safeParse({}).success).toBe(false);
	});
});

describe("ResetPasswordSchema", () => {
	it("exige mínimo 8 caracteres", () => {
		expect(ResetPasswordSchema.safeParse({ password: "1234567" }).success).toBe(false);
		expect(ResetPasswordSchema.safeParse({ password: "12345678" }).success).toBe(true);
	});

	it("limita la longitud máxima", () => {
		expect(ResetPasswordSchema.safeParse({ password: "a".repeat(129) }).success).toBe(false);
	});

	it("ignora campos extra como un token en el body", () => {
		const result = ResetPasswordSchema.safeParse({ password: "12345678", token: "x" });
		expect(result.data).toEqual({ password: "12345678" });
	});
});

describe("ResetPasswordFormSchema", () => {
	it("acepta contraseñas que coinciden", () => {
		const values = { password: "Secreta123", confirmPassword: "Secreta123" };
		expect(ResetPasswordFormSchema.safeParse(values).success).toBe(true);
	});

	it("marca el error en confirmPassword si no coinciden", () => {
		const result = ResetPasswordFormSchema.safeParse({
			password: "Secreta123",
			confirmPassword: "Secreta124",
		});
		expect(result.success).toBe(false);
		expect(result.error?.issues[0]?.path).toEqual(["confirmPassword"]);
		expect(result.error?.issues[0]?.message).toBe("Las contraseñas no coinciden");
	});
});
