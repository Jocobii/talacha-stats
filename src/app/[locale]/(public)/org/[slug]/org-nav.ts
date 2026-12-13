/**
 * org-nav.ts — construcción de la navegación del shell público de la org
 * (lógica pura, sin JSX, para mantener OrgShellHeader/OrgShellMobileMenu
 * bajo el límite de 150 líneas, §3.5 AGENTS.md).
 *
 * "Cablear a lo existente": con UNA liga activa, Ranking apunta al
 * tab de esa liga (para una sola liga, el agregado y el tab individual
 * son lo mismo); con varias, Ligas va al índice `/ligas`, Ranking va a
 * `/ranking`. Las jornadas viven en la pestaña "Jornada" de cada liga. Análisis: con una liga va directo a
 * `/{liga}/analisis`; con varias, a `/analisis` (elige liga). Reglamento deja de ser "Pronto" desde Fase 5
 * (docs/ORG-SITE-IMPLEMENTATION-PLAN.md §10.1) y apunta a `/reglamento`
 * (página real agregada en Fase 6). Ver docs/SUBDOMINIOS-MULTITENANT.md.
 */

import {
	Home,
	Trophy,
	Medal,
	BarChart3,
	BookOpen,
	Briefcase,
	MapPin,
	type LucideIcon,
} from "lucide-react";
import type { OrgShellLabels } from "./OrgPublicShell";

export type OrgNavItem = {
	id: string;
	label: string;
	icon: LucideIcon;
	/** ruta relativa dentro del subdominio, o null si está "Pronto" */
	href: string | null;
};

export function buildOrgNav(
	leagues: { slug: string; name: string }[],
	labels: OrgShellLabels["nav"],
	/** Módulo de servicios habilitado y con al menos un servicio activo. */
	hasServices = false,
	/** Módulo de renta de canchas habilitado y con al menos una cancha rentable. */
	hasRentals = false,
): OrgNavItem[] {
	const single = leagues.length === 1 ? leagues[0] : null;

	return [
		{ id: "home", label: labels.home, icon: Home, href: "/" },
		{
			id: "ligas",
			label: labels.ligas,
			icon: Trophy,
			href: single ? `/${single.slug}` : "/ligas",
		},
		{
			id: "ranking",
			label: labels.ranking,
			icon: Medal,
			href: single ? `/${single.slug}?tab=tabla` : "/ranking",
		},
		{
			id: "analisis",
			label: labels.analisis,
			icon: BarChart3,
			href: single ? `/${single.slug}/analisis` : "/analisis",
		},
		...(hasServices
			? [{ id: "servicios", label: labels.servicios, icon: Briefcase, href: "/servicios" }]
			: []),
		...(hasRentals
			? [{ id: "canchas", label: labels.canchas, icon: MapPin, href: "/canchas" }]
			: []),
		{ id: "reglamento", label: labels.reglamento, icon: BookOpen, href: "/reglamento" },
	];
}

/** "Home" activo solo en la raíz; "Ranking"/"Reglamento" en sus
 * propias rutas; "Ligas" en cualquier página de liga (nunca en /ranking,
 * /reglamento, /servicios, /canchas ni /player/...). El resto no marca activo (tabs vía
 * searchParams, o "Pronto"). */
export function resolveActiveNavId(pathname: string): string {
	if (pathname === "/") return "home";
	if (pathname === "/ranking") return "ranking";
	if (pathname === "/analisis") return "analisis";
	if (pathname === "/reglamento") return "reglamento";
	if (pathname === "/servicios") return "servicios";
	if (pathname === "/canchas") return "canchas";
	if (pathname === "/ligas") return "ligas";
	const isLeaguePage =
		pathname !== "/" &&
		pathname !== "/ranking" &&
		pathname !== "/analisis" &&
		pathname !== "/reglamento" &&
		pathname !== "/servicios" &&
		pathname !== "/canchas" &&
		!pathname.startsWith("/player/");
	return isLeaguePage ? "ligas" : "";
}
