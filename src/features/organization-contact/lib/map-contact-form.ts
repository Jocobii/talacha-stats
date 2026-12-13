import type { OrganizationContact } from "@/db/schema";
import { formatMxPhoneNational } from "@/shared/lib/phone";
import type { OrgContactFormValues } from "../types";

export const EMPTY_CONTACT_FORM: OrgContactFormValues = {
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

/** Fila de DB (o null = sin configurar) → valores del formulario. */
export function mapContactToForm(row: OrganizationContact | null): OrgContactFormValues {
	if (!row) return EMPTY_CONTACT_FORM;
	return {
		whatsapp: row.whatsapp ? formatMxPhoneNational(row.whatsapp) : "",
		phone: row.phone ? formatMxPhoneNational(row.phone) : "",
		email: row.email ?? "",
		facebookUrl: row.facebookUrl ?? "",
		instagramUrl: row.instagramUrl ?? "",
		tiktokUrl: row.tiktokUrl ?? "",
		mapsUrl: row.mapsUrl ?? "",
		about: row.about ?? "",
		businessHours: row.businessHours ?? "",
	};
}
