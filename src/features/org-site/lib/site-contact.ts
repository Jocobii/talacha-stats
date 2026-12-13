/**
 * features/org-site/lib/site-contact.ts
 *
 * Datos de contacto que el home puede usar, ya recortados a lo que hace falta
 * (nunca teléfono ni email). `whatsapp` es el número CRUDO y solo vive en el
 * servidor: los mappers lo convierten en un `href` y no baja al cliente. Es
 * null cuando la organización no tiene `site.whatsapp_cta`.
 */

export type SiteContact = {
	whatsapp: string | null;
	about: string | null;
	mapsUrl: string | null;
	businessHours: string | null;
	facebookUrl: string | null;
	instagramUrl: string | null;
	tiktokUrl: string | null;
};

export const EMPTY_SITE_CONTACT: SiteContact = {
	whatsapp: null,
	about: null,
	mapsUrl: null,
	businessHours: null,
	facebookUrl: null,
	instagramUrl: null,
	tiktokUrl: null,
};
