import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/shared/lib/auth", () => ({ getSessionUserFromRequest: vi.fn() }));
vi.mock("@/features/entitlements", () => ({ requireFeature: vi.fn() }));
vi.mock("@/features/site-services/service-actions", () => ({
	createService: vi.fn(),
	updateService: vi.fn(),
	removeService: vi.fn(),
}));

import { requireFeature } from "@/features/entitlements";
import {
	createService,
	removeService,
	updateService,
} from "@/features/site-services/service-actions";
import { getSessionUserFromRequest } from "@/shared/lib/auth";
import { FEATURE_NOT_ENTITLED_CODE } from "@/shared/entitlements";
import { POST } from "./route";
import { DELETE, PUT } from "./[serviceId]/route";

const session = vi.mocked(getSessionUserFromRequest);
const gate = vi.mocked(requireFeature);
const create = vi.mocked(createService);
const update = vi.mocked(updateService);
const remove = vi.mocked(removeService);

const collectionCtx = { params: Promise.resolve({ id: "org-1" }) };
const itemCtx = { params: Promise.resolve({ id: "org-1", serviceId: "s1" }) };
const owner = { id: "u1", role: "owner", organizationId: null } as never;
const ownOrganizer = { id: "u2", role: "organizer", organizationId: "org-1" } as never;
const otherOrganizer = { id: "u3", role: "organizer", organizationId: "org-2" } as never;

const VALID = {
	title: "Escuelita",
	description: "",
	icon: "graduation",
	priceLabel: "",
	isActive: true,
};

const req = (method: string, body?: unknown) =>
	new Request("http://x", { method, body: body === undefined ? undefined : JSON.stringify(body) });

describe("servicios — compuerta (POST)", () => {
	beforeEach(() => {
		vi.resetAllMocks();
		gate.mockResolvedValue({ ok: true });
		create.mockResolvedValue({ ok: true, id: "s1" });
	});

	it("sin sesión → 401", async () => {
		session.mockResolvedValue(null);
		expect((await POST(req("POST", VALID), collectionCtx)).status).toBe(401);
	});

	it("organizer de otra org → 403 y no consulta entitlement ni escribe", async () => {
		session.mockResolvedValue(otherOrganizer);
		expect((await POST(req("POST", VALID), collectionCtx)).status).toBe(403);
		expect(gate).not.toHaveBeenCalled();
		expect(create).not.toHaveBeenCalled();
	});

	it("org sin el módulo → 403 con código FEATURE_NOT_ENTITLED y no escribe", async () => {
		session.mockResolvedValue(ownOrganizer);
		gate.mockResolvedValue({
			ok: false,
			code: FEATURE_NOT_ENTITLED_CODE,
			message: "No disponible",
		});
		const res = await POST(req("POST", VALID), collectionCtx);
		expect(res.status).toBe(403);
		expect((await res.json()).code).toBe(FEATURE_NOT_ENTITLED_CODE);
		expect(create).not.toHaveBeenCalled();
		expect(gate).toHaveBeenCalledWith("org-1", "site.services");
	});

	it("el owner también necesita el módulo habilitado en la org", async () => {
		session.mockResolvedValue(owner);
		gate.mockResolvedValue({
			ok: false,
			code: FEATURE_NOT_ENTITLED_CODE,
			message: "No disponible",
		});
		expect((await POST(req("POST", VALID), collectionCtx)).status).toBe(403);
	});
});

describe("POST /services", () => {
	beforeEach(() => {
		vi.resetAllMocks();
		session.mockResolvedValue(ownOrganizer);
		gate.mockResolvedValue({ ok: true });
		create.mockResolvedValue({ ok: true, id: "s1" });
	});

	it("crea y devuelve el id (vacíos → null)", async () => {
		const res = await POST(req("POST", VALID), collectionCtx);
		expect(res.status).toBe(200);
		expect((await res.json()).data).toEqual({ id: "s1" });
		expect(create).toHaveBeenCalledWith(
			"org-1",
			expect.objectContaining({ description: null, priceLabel: null }),
		);
	});

	it("body inválido → 400", async () => {
		const res = await POST(req("POST", { ...VALID, title: "a" }), collectionCtx);
		expect(res.status).toBe(400);
		expect(create).not.toHaveBeenCalled();
	});

	it("límite alcanzado → 409 con código", async () => {
		create.mockResolvedValue({ ok: false, code: "SERVICE_LIMIT_REACHED", message: "Máximo 12" });
		const res = await POST(req("POST", VALID), collectionCtx);
		expect(res.status).toBe(409);
		expect((await res.json()).code).toBe("SERVICE_LIMIT_REACHED");
	});

	it("error de DB → 500", async () => {
		vi.spyOn(console, "error").mockImplementation(() => {});
		create.mockRejectedValueOnce(new Error("db down"));
		expect((await POST(req("POST", VALID), collectionCtx)).status).toBe(500);
	});
});

describe("PUT / DELETE /services/[serviceId]", () => {
	beforeEach(() => {
		vi.resetAllMocks();
		session.mockResolvedValue(ownOrganizer);
		gate.mockResolvedValue({ ok: true });
	});

	it("PUT edita acotado a la org de la URL", async () => {
		update.mockResolvedValue(true);
		const res = await PUT(req("PUT", VALID), itemCtx);
		expect(res.status).toBe(200);
		expect(update).toHaveBeenCalledWith(
			"org-1",
			"s1",
			expect.objectContaining({ title: "Escuelita" }),
		);
	});

	it("PUT de un servicio que no es de la org → 404", async () => {
		update.mockResolvedValue(false);
		expect((await PUT(req("PUT", VALID), itemCtx)).status).toBe(404);
	});

	it("PUT con body inválido → 400", async () => {
		expect((await PUT(req("PUT", { ...VALID, icon: "rocket" }), itemCtx)).status).toBe(400);
		expect(update).not.toHaveBeenCalled();
	});

	it("PUT/DELETE sin el módulo → 403 y no tocan nada", async () => {
		gate.mockResolvedValue({
			ok: false,
			code: FEATURE_NOT_ENTITLED_CODE,
			message: "No disponible",
		});
		expect((await PUT(req("PUT", VALID), itemCtx)).status).toBe(403);
		expect((await DELETE(req("DELETE"), itemCtx)).status).toBe(403);
		expect(update).not.toHaveBeenCalled();
		expect(remove).not.toHaveBeenCalled();
	});

	it("DELETE elimina; inexistente → 404", async () => {
		remove.mockResolvedValueOnce(true).mockResolvedValueOnce(false);
		expect((await DELETE(req("DELETE"), itemCtx)).status).toBe(200);
		expect((await DELETE(req("DELETE"), itemCtx)).status).toBe(404);
		expect(remove).toHaveBeenCalledWith("org-1", "s1");
	});

	it("sin sesión → 401", async () => {
		session.mockResolvedValue(null);
		expect((await DELETE(req("DELETE"), itemCtx)).status).toBe(401);
	});
});
