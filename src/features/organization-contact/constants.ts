/**
 * features/organization-contact/constants.ts
 * Magic values del contacto público de la organización (docs/org-site-servicios/F1).
 */

export const orgContactUrl = (organizationId: string): string =>
	`/api/organizations/${organizationId}/contact`;

export const CONTACT_LIMITS = { email: 254, url: 300, about: 280, businessHours: 120 } as const;

/** Dominios permitidos por red: el sitio público renderiza estos links, así que no aceptamos cualquier URL. */
export const CONTACT_HOSTS = {
	facebook: ["facebook.com", "fb.com", "fb.me"],
	instagram: ["instagram.com"],
	tiktok: ["tiktok.com"],
	maps: ["google.com", "goo.gl"],
} as const;
