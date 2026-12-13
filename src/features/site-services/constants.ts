/**
 * features/site-services/constants.ts
 * Magic values del catálogo de servicios de la org (docs/org-site-servicios/F3).
 */

export const MAX_SITE_SERVICES = 12;

export const SERVICE_LIMITS = { title: 80, description: 280, priceLabel: 40 } as const;

export const siteServicesUrl = (organizationId: string): string =>
	`/api/organizations/${organizationId}/services`;

export const siteServiceUrl = (organizationId: string, serviceId: string): string =>
	`${siteServicesUrl(organizationId)}/${serviceId}`;

export const SERVICE_LIMIT_REACHED_CODE = "SERVICE_LIMIT_REACHED";
