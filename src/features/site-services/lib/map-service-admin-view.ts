import type { SiteService } from "@/db/schema";
import { SERVICE_ICON_LABELS, toServiceIconId } from "@/shared/site-services/icons";
import { MAX_SITE_SERVICES } from "../constants";
import type { ServiceAdminItem, ServiceAdminView } from "../types";

export const EMPTY_SERVICE_FORM = {
	title: "",
	description: "",
	icon: "star",
	priceLabel: "",
	isActive: true,
} as const;

function mapItem(row: SiteService): ServiceAdminItem {
	const icon = toServiceIconId(row.icon);
	return {
		id: row.id,
		title: row.title,
		description: row.description,
		priceLabel: row.priceLabel,
		icon,
		iconLabel: SERVICE_ICON_LABELS[icon],
		isActive: row.isActive,
		form: {
			title: row.title,
			description: row.description ?? "",
			icon,
			priceLabel: row.priceLabel ?? "",
			isActive: row.isActive,
		},
	};
}

/** Filas de DB → vista del admin (el cliente nunca recibe filas crudas). */
export function mapServiceAdminView(rows: readonly SiteService[]): ServiceAdminView {
	return {
		items: rows.map(mapItem),
		limit: MAX_SITE_SERVICES,
		canAdd: rows.length < MAX_SITE_SERVICES,
	};
}
