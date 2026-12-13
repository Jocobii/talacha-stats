import type { z } from "zod";
import type { ServiceIconId } from "@/shared/site-services/icons";
import type { ServiceFormSchema } from "./model/service-schema";

/** Lo que escribe el usuario (textos, "" = vacío). */
export type ServiceFormValues = z.input<typeof ServiceFormSchema>;

/** Lo que se guarda (normalizado, null = vacío). */
export type ServiceValues = z.output<typeof ServiceFormSchema>;

export type ServiceFieldName = keyof ServiceFormValues;
export type ServiceFieldErrors = Partial<Record<ServiceFieldName, string>>;

export type ServiceAdminItem = {
	id: string;
	title: string;
	description: string | null;
	priceLabel: string | null;
	icon: ServiceIconId;
	iconLabel: string;
	isActive: boolean;
	/** Valores listos para precargar el formulario de edición. */
	form: ServiceFormValues;
};

export type ServiceAdminView = {
	items: ServiceAdminItem[];
	limit: number;
	canAdd: boolean;
};
