/**
 * OrgShellHeader.tsx — header del shell público de la org, fiel al mockup
 * "Org Subdomain Home": logo + nombre a la izquierda, nav horizontal en
 * desktop, botón compartir + hamburguesa a la derecha. Reemplaza el topbar
 * de chips de ligas (docs/SUBDOMINIOS-MULTITENANT.md §4 — decisión revisada,
 * jul 2026; restyle Fase 5, docs/ORG-SITE-IMPLEMENTATION-PLAN.md §10.1).
 */

import { Menu, X } from "lucide-react";
import { Link } from "@/shared/i18n/navigation";
import { cn } from "@/shared/lib/cn";
import ShareButton from "@/shared/ui/ShareButton";
import type { OrgNavItem } from "./org-nav";

type OrgShellData = {
	slug: string;
	name: string;
	logoUrl: string | null;
	city: string;
};

export function OrgShellHeader({
	org,
	nav,
	activeId,
	soonLabel,
	mobileOpen,
	onToggleMobile,
}: {
	org: OrgShellData;
	nav: OrgNavItem[];
	activeId: string;
	soonLabel: string;
	mobileOpen: boolean;
	onToggleMobile: () => void;
}) {
	const initial = org.name.charAt(0).toUpperCase();

	return (
		<header className="sticky top-0 z-40 bg-pitch/95 backdrop-blur border-b border-line">
			<div className="max-w-[1120px] mx-auto flex items-center justify-between gap-4 px-4 md:px-0 h-[72px]">
				<Link href="/" className="flex items-center gap-3 min-w-0 shrink-0">
					{org.logoUrl ? (
						// eslint-disable-next-line @next/next/no-img-element
						<img
							src={org.logoUrl}
							alt=""
							width={40}
							height={40}
							className="w-10 h-10 rounded-xl object-cover border border-brand shrink-0"
						/>
					) : (
						<span className="w-10 h-10 rounded-xl shrink-0 grid place-items-center bg-brand/15 border border-brand font-display font-black text-brand-ink text-base">
							{initial}
						</span>
					)}
					<span className="font-display font-black uppercase tracking-[0.01em] leading-none text-[22px] text-ink truncate">
						{org.name}
					</span>
				</Link>

				<nav className="hidden md:flex items-center gap-1">
					{nav.map((item) => (
						<NavLink
							key={item.id}
							item={item}
							active={activeId === item.id}
							soonLabel={soonLabel}
						/>
					))}
				</nav>

				<div className="flex items-center gap-2 shrink-0">
					<ShareButton title={org.name} variant="icon" className="hidden md:flex" />
					<button
						onClick={onToggleMobile}
						className="md:hidden text-ink-2 p-1.5"
						aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
						aria-expanded={mobileOpen}
					>
						{mobileOpen ? (
							<X size={20} strokeWidth={1.75} />
						) : (
							<Menu size={20} strokeWidth={1.75} />
						)}
					</button>
				</div>
			</div>
		</header>
	);
}

function NavLink({
	item,
	active,
	soonLabel,
}: {
	item: OrgNavItem;
	active: boolean;
	soonLabel: string;
}) {
	const className = cn(
		"text-[13.5px] font-semibold transition-colors rounded-lg px-2.5 py-1.5",
		active ? "text-brand-ink bg-brand/10" : "text-ink-2 hover:text-ink hover:bg-surface",
	);

	if (item.href === null) {
		return (
			<span className="flex items-center gap-1.5 text-[13.5px] font-medium text-ink-3 cursor-default select-none rounded-lg px-2.5 py-1.5">
				{item.label}
				<span className="text-[9.5px] font-bold uppercase tracking-wide border border-line rounded-full px-1.5 py-px">
					{soonLabel}
				</span>
			</span>
		);
	}

	return (
		<Link href={item.href} className={className}>
			{item.label}
		</Link>
	);
}
