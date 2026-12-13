import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/shared/lib/auth", () => ({ getSessionUserFromRequest: vi.fn() }));
vi.mock("@/entities/organization", () => ({ upsertOrgContact: vi.fn() }));

import { upsertOrgContact } from "@/entities/organization";
import { getSessionUserFromRequest } from "@/shared/lib/auth";
import { PUT } from "./route";

const session = vi.mocked(getSessionUserFromRequest);
const upsert = vi.mocked(upsertOrgContact);

const ctx = { params: Promise.resolve({ id: "org-1" }) };
const owner = { id: "u1", role: "owner", organizationId: null } as never;
const ownOrganizer = { id: "u2", role: "organizer", organizationId: "org-1" } as never;
const otherOrganizer = { id: "u3", role: "organizer", organizationId: "org-2" } as never;

const emptyForm = {
	whatsapp: "",
	phone: "",
	email: "",
	facebookUrl: "",
	instagramUrl: "",
	tiktokUrl: "",
	mapsUrl: "",
	about: "",
	businessHours: "",
};

function put(body: unknown) {
	return PUT(new Request("http://x", { method: "PUT", body: JSON.stringify(body) }), ctx);
}

describe("PUT /api/organizations/[id]/contact", () => {
	beforeEach(() => {
		vi.resetAllMocks();
		upsert.mockResolvedValue({
			id: "c1",
			organizationId: "org-1",
			whatsapp: "526641234567",
			phone: null,
			email: null,
			facebookUrl: null,
			instagramUrl: null,
			tiktokUrl: null,
			mapsUrl: null,
			about: null,
			businessHours: null,
			updatedAt: new Date(),
		});
	});

	it("sin sesión → 401", async () => {
		session.mockResolvedValue(null);
		expect((await put(emptyForm)).status).toBe(401);
	});

	it("organizer de otra org → 403 y no escribe", async () => {
		session.mockResolvedValue(otherOrganizer);
		expect((await put(emptyForm)).status).toBe(403);
		expect(upsert).not.toHaveBeenCalled();
	});

	it("organizer de la org → 200 y guarda el WhatsApp normalizado", async () => {
		session.mockResolvedValue(ownOrganizer);
		const res = await put({ ...emptyForm, whatsapp: "664 123 4567" });
		expect(res.status).toBe(200);
		expect(upsert).toHaveBeenCalledWith(
			"org-1",
			expect.objectContaining({ whatsapp: "526641234567", email: null }),
		);
		expect((await res.json()).data.whatsapp).toBe("664 123 4567");
	});

	it("owner puede editar cualquier org", async () => {
		session.mockResolvedValue(owner);
		expect((await put(emptyForm)).status).toBe(200);
	});

	it("body inválido → 400 con mensaje", async () => {
		session.mockResolvedValue(owner);
		const res = await put({ ...emptyForm, whatsapp: "12" });
		expect(res.status).toBe(400);
		expect((await res.json()).error.length).toBeGreaterThan(0);
	});

	it("error de DB → 500", async () => {
		session.mockResolvedValue(owner);
		upsert.mockRejectedValueOnce(new Error("db down"));
		expect((await put(emptyForm)).status).toBe(500);
	});
});
