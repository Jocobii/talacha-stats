"use client";

/**
 * OrgPublicShell.tsx
 *
 * Shell del "sitio" público de una organización (docs/SUBDOMINIOS-MULTITENANT.md
 * §4, docs/ORG-THEMING.md §5). Vive en org/[slug]/layout.tsx, así que envuelve
 * TODO el subárbol (home, liga, tabs).
 *
 * Rediseño (jul 2026): header tipo mockup "Org Subdomain Home" — logo+nombre
 * a la izquierda, nav horizontal en desktop, dropdown mobile bajo el header.
 * Reemplaza el shell anterior (sidebar de escritorio + topbar de chips de
 * ligas): el mockup no tiene chips ni sidebar persistente, solo header + nav.
 *
 * Client Component: necesita usePathname() para el estado activo y estado
 * local para el menú mobile. Los datos scoped y los textos (i18n) llegan como
 * props desde el layout (server).
 */

import { ReactNode, useState } from "react";
import type { OrgSiteFeatures, OrgWhatsappCta } from "@/features/org-site";
import { usePathname } from "@/shared/i18n/navigation";
import { cn } from "@/shared/lib/cn";
import { buildOrgNav, resolveActiveNavId } from "./org-nav";
import { OrgShellHeader } from "./OrgShellHeader";
import { OrgShellMobileMenu } from "./OrgShellMobileMenu";
import { OrgShellFooter } from "./OrgShellFooter";
import { OrgWhatsappFab } from "./OrgWhatsappFab";

export type OrgShellLabels = {
	nav: {
		home: string;
		ligas: string;
		ranking: string;
		analisis: string;
		reglamento: string;
		servicios: string;
		canchas: string;
	};
	whatsapp: { fab: string; cta: string };
	soon: string;
	viewCityLeagues: string;
	poweredBy: string;
};

type OrgShellData = {
	slug: string;
	name: string;
	logoUrl: string | null;
	city: string;
	leagues: { slug: string; name: string }[];
};

export default function OrgPublicShell({
	org,
	labels,
	whatsappCta,
	hasServices,
	hasRentals,
	viewCityLeaguesHref,
	children,
}: {
	/** Módulos habilitados (flags serializables). Aún sin consumidor: lo usan el WhatsApp
	 *  flotante y el CTA del header cuando lleguen (F1+). */
	features?: OrgSiteFeatures;
	/** CTA de WhatsApp ya resuelto por el servidor (módulo habilitado + número). Sin él no se pinta nada. */
	whatsappCta?: OrgWhatsappCta;
	/** Módulo de servicios habilitado y con al menos un servicio activo: muestra "Servicios" en el nav. */
	hasServices?: boolean;
	/** Módulo de renta habilitado y con al menos una cancha rentable: muestra "Canchas" en el nav. */
	hasRentals?: boolean;
	org: OrgShellData;
	labels: OrgShellLabels;
	viewCityLeaguesHref: string;
	children: ReactNode;
}) {
	const pathname = usePathname();
	const [mobileOpen, setMobileOpen] = useState(false);

	const nav = buildOrgNav(org.leagues, labels.nav, hasServices, hasRentals);
	const activeId = resolveActiveNavId(pathname);

	// Cerrar el menú al navegar: en el onClick de cada link, no en un efecto
	// sobre pathname (sin setState dentro de useEffect, AGENTS.md §7.2).
	const closeMenu = () => setMobileOpen(false);

	return (
		<div className={cn("min-h-screen flex flex-col bg-pitch text-ink", whatsappCta && "pb-20")}>
			<OrgShellHeader
				org={org}
				nav={nav}
				activeId={activeId}
				soonLabel={labels.soon}
				cta={whatsappCta && { href: whatsappCta.href, label: labels.whatsapp.cta }}
				mobileOpen={mobileOpen}
				onToggleMobile={() => setMobileOpen((v) => !v)}
			/>

			{mobileOpen && (
				<OrgShellMobileMenu
					nav={nav}
					activeId={activeId}
					soonLabel={labels.soon}
					onNavigate={closeMenu}
				/>
			)}

			<main className="flex-1 w-full overflow-x-hidden">{children}</main>

			{whatsappCta && !mobileOpen && (
				<OrgWhatsappFab href={whatsappCta.href} label={labels.whatsapp.fab} />
			)}

			<OrgShellFooter
				orgName={org.name}
				viewCityLeaguesHref={viewCityLeaguesHref}
				viewCityLeaguesLabel={labels.viewCityLeagues}
				poweredByLabel={labels.poweredBy}
			/>
		</div>
	);
}
