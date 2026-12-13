/**
 * OrgShellHeader.tsx — header del shell público de la org, fiel al mockup
 * "Org Subdomain Home": logo + nombre a la izquierda, nav horizontal en
 * desktop, botón compartir + hamburguesa a la derecha. Reemplaza el topbar
 * de chips de ligas (docs/SUBDOMINIOS-MULTITENANT.md §4 — decisión revisada,
 * jul 2026; restyle Fase 5, docs/ORG-SITE-IMPLEMENTATION-PLAN.md §10.1).
 */

import { Menu, MessageCircle, X } from "lucide-react";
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
	cta,
	mobileOpen,
	onToggleMobile,
}: {
	org: OrgShellData;
	nav: OrgNavItem[];
	activeId: string;
	soonLabel: string;
	/** CTA de contacto (WhatsApp). Solo desktop: en móvil lo cubre el botón flotante. */
	cta?: { href: string; label: string };
	mobileOpen: boolean;
	onToggleMobile: () => void;
}) {
	const initial = org.name.charAt(0).toUpperCase();

	return (
		<header className="sticky top-0 z-40 bg-pitch/95 backdrop-blur border-b border-line">
			<div className="mx-auto flex h-16 max-w-[1280px] items-center gap-4 px-5 md:h-[72px] md:gap-8 md:px-10">
				<Link href="/" className="flex items-center gap-3 min-w-0 shrink-0">
					{org.logoUrl ? (
						// eslint-disable-next-line @next/next/no-img-element
						<img
							src={org.logoUrl}
							alt=""
							width={40}
							height={40}
							className="size-9 shrink-0 rounded-[11px] border-2 border-brand object-cover md:size-10"
						/>
					) : (
						<span className="grid size-9 shrink-0 place-items-center rounded-[11px] border-2 border-brand bg-[#111814] font-display text-[22px] font-extrabold leading-none text-brand md:size-10 md:text-2xl">
							{initial}
						</span>
					)}
					<span className="font-display text-xl font-extrabold uppercase leading-none tracking-[0.01em] text-ink truncate md:text-[22px]">
						{org.name}
					</span>
				</Link>

				<nav className="hidden min-w-0 flex-1 items-center gap-1 lg:flex">
					{/* "Pronto" (sin href) siempre al final, como en el mockup */}
					{[...nav]
						.sort((a, b) => Number(a.href === null) - Number(b.href === null))
						.map((item) => (
							<NavLink
								key={item.id}
								item={item}
								active={activeId === item.id}
								soonLabel={soonLabel}
							/>
						))}
				</nav>

				<div className="ml-auto flex shrink-0 items-center gap-2 lg:ml-0">
					{cta && (
						<a
							href={cta.href}
							target="_blank"
							rel="noopener noreferrer"
							className="hidden h-10 items-center gap-2 rounded-[10px] bg-brand px-4 text-sm font-semibold text-pitch transition-opacity hover:opacity-90 xl:inline-flex"
						>
							<MessageCircle size={16} strokeWidth={2} />
							{cta.label}
						</a>
					)}
					<ShareButton
						title={org.name}
						variant="full"
						className="hidden h-10 rounded-[10px] border border-[#353535] bg-surface px-4 text-sm text-ink md:inline-flex"
					/>
					<button
						onClick={onToggleMobile}
						className="grid size-11 place-items-center text-ink-2 lg:hidden"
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
		"text-sm font-semibold transition-colors rounded-[9px] px-3.5 py-2",
		active ? "text-brand bg-brand/10" : "text-ink-2 hover:text-ink hover:bg-surface",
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
