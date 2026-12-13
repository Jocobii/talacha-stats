/**
 * features/organization-contact/index.ts
 * Contacto público de la organización (docs/org-site-servicios/F1).
 * El Zod (model/contact-schema) lo importa el route handler por ruta directa.
 */

export { OrgContactPanel } from "./ui/OrgContactPanel";
export { mapContactToForm, EMPTY_CONTACT_FORM } from "./lib/map-contact-form";
export type { OrgContactFormValues, OrgContactValues } from "./types";
