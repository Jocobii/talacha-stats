import { beforeEach, describe, expect, it, vi } from "vitest";

const tx = {};
vi.mock("@/db", () => ({
	db: { transaction: vi.fn(async (cb: (t: unknown) => unknown) => cb(tx)) },
}));
vi.mock("./lib/entitlement-writes", () => ({
	organizationExists: vi.fn(),
	findEntitlementRow: vi.fn(),
	upsertEntitlementRow: vi.fn(),
	deleteEntitlementRow: vi.fn(),
	insertEntitlementEvent: vi.fn(),
}));

import { db } from "@/db";
import * as writes from "./lib/entitlement-writes";
import { removeEntitlement } from "./remove-entitlement";
import { setEntitlement } from "./set-entitlement";

const input = { effect: "grant", source: "pilot", endsAt: null, note: null } as const;
const existing = { featureKey: "site.services", effect: "grant" } as never;

describe("setEntitlement", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(writes.organizationExists).mockResolvedValue(true);
		vi.mocked(writes.findEntitlementRow).mockResolvedValue(null);
		vi.mocked(writes.upsertEntitlementRow).mockResolvedValue(existing);
	});

	it("key desconocida → UNKNOWN_FEATURE sin abrir transacción", async () => {
		const res = await setEntitlement("o", "no.existe", input, "u");
		expect(res).toMatchObject({ ok: false, code: "UNKNOWN_FEATURE" });
		expect(db.transaction).not.toHaveBeenCalled();
	});

	it("key core → CORE_FEATURE sin escribir", async () => {
		const res = await setEntitlement("o", "core.registration", input, "u");
		expect(res).toMatchObject({ ok: false, code: "CORE_FEATURE" });
		expect(writes.upsertEntitlementRow).not.toHaveBeenCalled();
	});

	it("org inexistente → ORG_NOT_FOUND sin escribir", async () => {
		vi.mocked(writes.organizationExists).mockResolvedValue(false);
		const res = await setEntitlement("o", "site.services", input, "u");
		expect(res).toMatchObject({ ok: false, code: "ORG_NOT_FOUND" });
		expect(writes.upsertEntitlementRow).not.toHaveBeenCalled();
	});

	it("alta: upsert + evento set con before null", async () => {
		const res = await setEntitlement("o", "site.services", input, "u");
		expect(res).toEqual({ ok: true });
		expect(writes.insertEntitlementEvent).toHaveBeenCalledWith(
			tx,
			expect.objectContaining({ action: "set", before: null, after: existing, actorUserId: "u" }),
		);
	});

	it("cambio: el evento guarda before y after", async () => {
		const prev = { effect: "revoke" } as never;
		vi.mocked(writes.findEntitlementRow).mockResolvedValue(prev);
		await setEntitlement("o", "site.services", input, "u");
		expect(writes.insertEntitlementEvent).toHaveBeenCalledWith(
			tx,
			expect.objectContaining({ before: prev, after: existing }),
		);
	});

	it("fin anterior al inicio efectivo → INVALID_DATES sin escribir", async () => {
		const res = await setEntitlement(
			"o",
			"site.services",
			{ ...input, startsAt: new Date("2027-02-01"), endsAt: new Date("2027-01-01") },
			"u",
		);
		expect(res).toMatchObject({ ok: false, code: "INVALID_DATES" });
		expect(writes.upsertEntitlementRow).not.toHaveBeenCalled();
	});

	it("si el evento falla, el error se propaga (rollback de la transacción)", async () => {
		vi.mocked(writes.insertEntitlementEvent).mockRejectedValueOnce(new Error("db"));
		await expect(setEntitlement("o", "site.services", input, "u")).rejects.toThrow("db");
	});
});

describe("removeEntitlement", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(writes.organizationExists).mockResolvedValue(true);
	});

	it("core → CORE_FEATURE", async () => {
		const res = await removeEntitlement("o", "core.standings", "u");
		expect(res).toMatchObject({ ok: false, code: "CORE_FEATURE" });
	});

	it("con fila: borra y registra evento removed", async () => {
		vi.mocked(writes.findEntitlementRow).mockResolvedValue(existing);
		expect(await removeEntitlement("o", "site.services", "u")).toEqual({ ok: true });
		expect(writes.deleteEntitlementRow).toHaveBeenCalledWith(tx, "o", "site.services");
		expect(writes.insertEntitlementEvent).toHaveBeenCalledWith(
			tx,
			expect.objectContaining({ action: "removed", before: existing, after: null }),
		);
	});

	it("sin fila: ok e idempotente, sin evento", async () => {
		vi.mocked(writes.findEntitlementRow).mockResolvedValue(null);
		expect(await removeEntitlement("o", "site.services", "u")).toEqual({ ok: true });
		expect(writes.deleteEntitlementRow).not.toHaveBeenCalled();
		expect(writes.insertEntitlementEvent).not.toHaveBeenCalled();
	});

	it("org inexistente → ORG_NOT_FOUND", async () => {
		vi.mocked(writes.organizationExists).mockResolvedValue(false);
		expect(await removeEntitlement("o", "site.services", "u")).toMatchObject({
			ok: false,
			code: "ORG_NOT_FOUND",
		});
	});
});
