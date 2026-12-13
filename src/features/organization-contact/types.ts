import type { z } from "zod";
import type { ContactFormSchema } from "./model/contact-schema";

/** Lo que escribe el usuario: todo texto, "" = vacío. */
export type OrgContactFormValues = z.input<typeof ContactFormSchema>;

/** Lo que se guarda: normalizado, null = vacío. */
export type OrgContactValues = z.output<typeof ContactFormSchema>;

export type OrgContactFieldName = keyof OrgContactFormValues;
export type OrgContactFieldErrors = Partial<Record<OrgContactFieldName, string>>;
