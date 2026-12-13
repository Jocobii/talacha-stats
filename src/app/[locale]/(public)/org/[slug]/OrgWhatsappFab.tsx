/**
 * OrgWhatsappFab.tsx — botón flotante de WhatsApp del sitio público de la org.
 * Solo se monta si el servidor resolvió un CTA (módulo habilitado + número):
 * este componente no decide nada, solo pinta. Respeta el safe-area de iOS.
 */

import { MessageCircle } from "lucide-react";

export function OrgWhatsappFab({ href, label }: { href: string; label: string }) {
	return (
		<a
			href={href}
			target="_blank"
			rel="noopener noreferrer"
			aria-label={label}
			title={label}
			className="fixed right-5 z-30 grid size-14 place-items-center rounded-full bg-brand text-pitch shadow-lg transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
			style={{ bottom: "calc(1.25rem + env(safe-area-inset-bottom))" }}
		>
			<MessageCircle size={26} strokeWidth={2} />
		</a>
	);
}
