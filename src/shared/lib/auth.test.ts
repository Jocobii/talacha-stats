import { describe, it, expect, vi, beforeEach } from "vitest";

const getUserById = vi.fn();
vi.mock("@/entities/user", () => ({ getUserById: (...a: unknown[]) => getUserById(...a) }));
vi.mock("next/headers", () => ({ cookies: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.spyOn(console, "warn").mockImplementation(() => {});

import { getSessionUserFromRequest } from "./auth";
import { signSession } from "./session";

function requestWith(token: string) {
	return new Request("https://talachastats.test/api/x", {
		headers: { cookie: `ts_session=${token}` },
	});
}

const baseUser = {
	id: "u1",
	email: "org@ejemplo.com",
	name: "Org",
	role: "organizer",
	active: true,
	organizationId: null,
	passwordChangedAt: null as Date | null,
};

describe("getSessionUserFromRequest — revocación por cambio de contraseña", () => {
	beforeEach(() => getUserById.mockReset());

	it("resuelve al usuario si no ha cambiado la contraseña", async () => {
		getUserById.mockResolvedValue(baseUser);
		const user = await getSessionUserFromRequest(requestWith(signSession("u1")));
		expect(user?.id).toBe("u1");
	});

	it("cierra la sesión emitida antes del cambio de contraseña", async () => {
		const token = signSession("u1");
		getUserById.mockResolvedValue({ ...baseUser, passwordChangedAt: new Date(Date.now() + 1000) });
		expect(await getSessionUserFromRequest(requestWith(token))).toBeNull();
	});

	it("mantiene la sesión emitida después del cambio", async () => {
		getUserById.mockResolvedValue({ ...baseUser, passwordChangedAt: new Date(Date.now() - 1000) });
		const user = await getSessionUserFromRequest(requestWith(signSession("u1")));
		expect(user?.id).toBe("u1");
	});

	it("rechaza usuarios inactivos", async () => {
		getUserById.mockResolvedValue({ ...baseUser, active: false });
		expect(await getSessionUserFromRequest(requestWith(signSession("u1")))).toBeNull();
	});
});
