import { buildWhatsappUrl } from "@/shared/lib/whatsapp";
import type { OrgWhatsappCta } from "../types";

type Input = {
	/** Número guardado de la org (52 + 10 dígitos) o null si no lo capturó. */
	whatsapp: string | null;
	/** Texto prellenado, ya traducido. Sin datos del visitante. */
	message: string;
};

/** null = no se pinta ni el botón flotante ni el CTA del header. */
export function mapOrgWhatsappCta({ whatsapp, message }: Input): OrgWhatsappCta | null {
	if (!whatsapp) return null;
	const href = buildWhatsappUrl(whatsapp, message);
	return href ? { href } : null;
}
