import type { EntitlementSource } from "@/db/schema";
import type { EntitlementRowStatus } from "../lib/map-entitlement-admin-view";

type BadgeTone = "neutral" | "brand" | "warn" | "danger";

export const STATUS_BADGE: Record<EntitlementRowStatus, { label: string; tone: BadgeTone }> = {
	active: { label: "Activo", tone: "brand" },
	scheduled: { label: "Programado", tone: "neutral" },
	expired: { label: "Vencido", tone: "warn" },
	revoked: { label: "Revocado", tone: "danger" },
	blocked: { label: "Bloqueado", tone: "warn" },
	off: { label: "Apagado", tone: "neutral" },
};

export const SOURCE_LABEL: Record<EntitlementSource, string> = {
	manual: "Manual",
	pilot: "Piloto",
	trial: "Prueba",
};
