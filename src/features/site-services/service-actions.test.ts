import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/entities/site-service", () => ({
	countSiteServices: vi.fn(),
	insertSiteService: vi.fn(),
	updateSiteService: vi.fn(),
	deleteSiteService: vi.fn(),
}));

import {
	countSiteServices,
	deleteSiteService,
	insertSiteService,
	updateSiteService,
} from "@/entities/site-service";
import { MAX_SITE_SERVICES, SERVICE_LIMIT_REACHED_CODE } from "./constants";
import { createService, removeService, updateService } from "./service-actions";
import type { ServiceValues } from "./types";

const count = vi.mocked(countSiteServices);
const insert = vi.mocked(insertSiteService);
const update = vi.mocked(updateSiteService);
const remove = vi.mocked(deleteSiteService);

const values: ServiceValues = {
	title: "Escuelita",
	description: null,
	icon: "graduation",
	priceLabel: null,
	isActive: true,
};

describe("service-actions", () => {
	beforeEach(() => vi.resetAllMocks());

	it("crea y devuelve el id", async () => {
		count.mockResolvedValue(3);
		insert.mockResolvedValue({ id: "s1" } as never);
		expect(await createService("org-1", values)).toEqual({ ok: true, id: "s1" });
		expect(insert).toHaveBeenCalledWith("org-1", values);
	});

	it("en el límite no inserta y avisa con código", async () => {
		count.mockResolvedValue(MAX_SITE_SERVICES);
		const result = await createService("org-1", values);
		expect(result).toMatchObject({ ok: false, code: SERVICE_LIMIT_REACHED_CODE });
		expect(insert).not.toHaveBeenCalled();
	});

	it("update: true si existía en esa org, false si no", async () => {
		update.mockResolvedValueOnce({ id: "s1" } as never).mockResolvedValueOnce(null);
		expect(await updateService("org-1", "s1", values)).toBe(true);
		expect(await updateService("org-1", "otro", values)).toBe(false);
		expect(update).toHaveBeenCalledWith("org-1", "otro", values);
	});

	it("remove delega con org + id", async () => {
		remove.mockResolvedValue(true);
		expect(await removeService("org-1", "s1")).toBe(true);
		expect(remove).toHaveBeenCalledWith("org-1", "s1");
	});
});
