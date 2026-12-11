"use client";

/**
 * features/org-site/ui/league/LeaguePageShell.tsx
 *
 * Esqueleto de la página de liga (mockup B1/B2): bloque superior con fondo
 * de marca que contiene el encabezado (`hero`) y la barra de pestañas
 * subrayadas; debajo, el panel activo y — en escritorio — la barra lateral.
 * Los paneles llegan ya renderizados desde el Server Component; aquí solo
 * vive el estado de la pestaña activa.
 */

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";

export type LeagueTabId = "tabla" | "goleadores" | "jornada" | "playoffs" | "sancionados";

export type LeagueTab = { id: LeagueTabId; label: string; panel: ReactNode };

const WRAP = "mx-auto w-full max-w-[1280px] px-5 lg:px-10";

function TabBar({
	tabs,
	active,
	onPick,
}: {
	tabs: LeagueTab[];
	active: LeagueTabId;
	onPick: (id: LeagueTabId) => void;
}) {
	const t = useTranslations("org");
	return (
		<div
			role="tablist"
			aria-label={t("leaguePage.tabsAria")}
			className="-mx-5 flex overflow-x-auto px-3 [scrollbar-width:none] lg:mx-0 lg:mt-2 lg:flex-wrap lg:gap-1 lg:px-0"
		>
			{tabs.map((tab) => {
				const on = tab.id === active;
				return (
					<button
						key={tab.id}
						type="button"
						role="tab"
						aria-selected={on}
						onClick={() => onPick(tab.id)}
						className={cn(
							"h-12 shrink-0 bg-transparent px-3.5 text-sm font-semibold lg:px-[18px] lg:text-[15px]",
							on
								? "text-ink shadow-[inset_0_-3px_0_var(--color-brand)]"
								: "text-ink-2 hover:text-ink",
						)}
					>
						{tab.label}
					</button>
				);
			})}
		</div>
	);
}

export function LeaguePageShell({
	hero,
	tabs,
	initialTab,
	notice,
	sidebar,
}: {
	hero: ReactNode;
	tabs: LeagueTab[];
	initialTab: LeagueTabId;
	notice?: ReactNode;
	sidebar?: ReactNode;
}) {
	const first = tabs.some((tab) => tab.id === initialTab) ? initialTab : "tabla";
	const [active, setActive] = useState<LeagueTabId>(first);
	const panel = tabs.find((tab) => tab.id === active)?.panel;
	return (
		<div className="flex flex-1 flex-col bg-pitch text-ink">
			<section className="league-hero-bg border-b border-line">
				<div className={cn(WRAP, "flex flex-col gap-3.5 pt-6 lg:gap-5 lg:pt-9")}>
					{hero}
					<TabBar tabs={tabs} active={active} onPick={setActive} />
				</div>
			</section>
			{notice}
			<div
				className={cn(
					WRAP,
					"flex flex-col gap-6 px-4 pb-10 pt-5 lg:flex-row lg:items-start lg:pb-16 lg:pt-8",
				)}
			>
				<main className="min-w-0 flex-1 lg:flex-[999_1_640px]">{panel}</main>
				{sidebar && (
					<aside className="hidden flex-col gap-4 lg:flex lg:flex-[1_1_300px]">{sidebar}</aside>
				)}
			</div>
		</div>
	);
}
