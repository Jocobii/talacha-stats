/**
 * features/site-services/index.ts
 * Catálogo de servicios de la org (docs/org-site-servicios/F3).
 * Los route handlers importan `service-actions` y `model/service-schema` por ruta directa.
 */

export { OrgServicesPanel } from "./ui/OrgServicesPanel";
export { mapServiceAdminView } from "./lib/map-service-admin-view";
export type { ServiceAdminItem, ServiceAdminView, ServiceFormValues } from "./types";
