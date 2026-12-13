import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/shared/lib/auth", () => ({ getSessionUserFromRequest: vi.fn() }));
vi.mock("@/features/entitlements", () => ({
	setEntitlement: vi.fn(),
	removeEntitlement: vi.fn(),
}));

import { removeEntitlement, setEntitlement } from "@/features/entitlements";
import { getSessionUserFromRequest } from "@/shared/lib/auth";
import { DELETE, PUT } from "./route";

const session = vi.mocked(getSessionUserFromRequest);
const setMock = vi.mocked(setEntitlement);
const removeMock = vi.mocked(removeEntitlement);

const ctx = { params: Promise.resolve({ id: "org-1", featureKey: "site.services" }) };
const owner = { id: "u1", role: "owner", organizationId: null } as never;
const organizer = { id: "u2", role: "organizer", organizationId: "org-1" } as never;

function put(body: unknown) {
	return PUT(new Request("http://x", { method: "PUT", body: JSON.stringify(body) }), ctx);
}
const validBody = { effect: "grant", source: "pilot", endsAt: null, note: null };

describe("PUT /entitlements/[featureKey]", () => {
	beforeEach(() => {
		vi.resetAllMocks();
		setMock.mockResolvedValue({ ok: true });
		removeMock.mockResolvedValue({ ok: true });
	});

	it("sin sesión → 401", async () => {
		session.mockResolvedValue(null);
		expect((await put(validBody)).status).toBe(401);
	});

	it("organizer (aunque sea de esa org) → 403 y no escribe", async () => {
		session.mockResolvedValue(organizer);
		expect((await put(validBody)).status).toBe(403);
		expect(setMock).not.toHaveBeenCalled();
	});

	it("owner con body válido → 200 y llama a la feature con su id", async () => {
		session.mockResolvedValue(owner);
		expect((await put(validBody)).status).toBe(200);
		expect(setMock).toHaveBeenCalledWith("org-1", "site.services", expect.anything(), "u1");
	});

	it("body inválido → 400 con mensaje", async () => {
		session.mockResolvedValue(owner);
		const res = await put({ ...validBody, effect: "x" });
		expect(res.status).toBe(400);
		expect((await res.json()).error.length).toBeGreaterThan(0);
	});

	it("endsAt anterior a startsAt → 400", async () => {
		session.mockResolvedValue(owner);
		const res = await put({
			...validBody,
			startsAt: "2027-02-01T00:00:00Z",
			endsAt: "2027-01-01T00:00:00Z",
		});
		expect(res.status).toBe(400);
	});

	it("CORE_FEATURE → 400 y ORG_NOT_FOUND → 404", async () => {
		session.mockResolvedValue(owner);
		setMock.mockResolvedValueOnce({ ok: false, code: "CORE_FEATURE", message: "m" });
		expect((await put(validBody)).status).toBe(400);
		setMock.mockResolvedValueOnce({ ok: false, code: "ORG_NOT_FOUND", message: "m" });
		expect((await put(validBody)).status).toBe(404);
	});

	it("error inesperado → 500", async () => {
		session.mockResolvedValue(owner);
		vi.spyOn(console, "error").mockImplementation(() => undefined);
		setMock.mockRejectedValueOnce(new Error("boom"));
		expect((await put(validBody)).status).toBe(500);
	});
});

describe("DELETE /entitlements/[featureKey]", () => {
	beforeEach(() => {
		vi.resetAllMocks();
		removeMock.mockResolvedValue({ ok: true });
	});

	it("organizer → 403; owner → 200", async () => {
		const req = () => new Request("http://x", { method: "DELETE" });
		session.mockResolvedValue(organizer);
		expect((await DELETE(req(), ctx)).status).toBe(403);
		session.mockResolvedValue(owner);
		expect((await DELETE(req(), ctx)).status).toBe(200);
		expect(removeMock).toHaveBeenCalledWith("org-1", "site.services", "u1");
	});
});
