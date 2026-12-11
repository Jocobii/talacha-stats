"use client";

/**
 * features/org-site/ui/league/LeagueSwitcher.tsx
 *
 * Botón "Cambiar liga" junto al breadcrumb + panel con las ligas activas
 * (mockup E3 / B1 / B2, plan §16.4). Se cierra con Escape o clic fuera.
 * Con una sola liga activa no se renderiza.
 */

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, ChevronRight, ArrowLeftRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import { cn } from "@/shared/lib/cn";
import type { LeagueSwitcherItemView } from "../../league-page-types";
import { STATUS_DOT_CLASS } from "./status-dot";
import { LEAGUES_INDEX_HREF } from "../../constants";

function useDismiss(open: boolean, close: () => void) {
	const ref = useRef<HTMLDivElement>(null);
	useEffect(() => {
		if (!open) return;
		const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
		const onClick = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && close();
		document.addEventListener("keydown", onKey);
		document.addEventListener("mousedown", onClick);
		return () => {
			document.removeEventListener("keydown", onKey);
			document.removeEventListener("mousedown", onClick);
		};
	}, [open, close]);
	return ref;
}

function SwitcherOption({ item }: { item: LeagueSwitcherItemView }) {
	const t = useTranslations("org");
	const status = t(`site.leagues.status.${item.statusKey}`);
	const meta = item.lastJornada
		? t("leaguePage.switcher.metaJornada", {
				day: item.dayLabel,
				status,
				jornada: item.lastJornada,
			})
		: t("leaguePage.switcher.meta", { day: item.dayLabel, status });
	return (
		<Link
			href={item.href ?? "/"}
			aria-current={item.isCurrent ? "page" : undefined}
			className={cn(
				"flex min-h-14 items-center gap-3 rounded-[10px] px-3 py-2 text-ink no-underline hover:bg-surface-2 hover:text-ink",
				item.isCurrent && "bg-surface-2",
			)}
		>
			<span className={cn("h-2 w-2 shrink-0 rounded-full", STATUS_DOT_CLASS[item.tone])} />
			<span className="flex min-w-0 flex-1 flex-col gap-[3px]">
				<span className="truncate text-sm font-semibold">{item.name}</span>
				<span className="truncate text-xs text-ink-2">{meta}</span>
			</span>
			{item.isCurrent && <Check size={18} strokeWidth={2.4} className="shrink-0 text-brand" />}
		</Link>
	);
}

function SwitcherPanel({ items }: { items: LeagueSwitcherItemView[] }) {
	const t = useTranslations("org");
	return (
		<div
			id="selector-liga"
			role="dialog"
			aria-label={t("leaguePage.switcher.aria")}
			className="absolute -left-2 -right-2 top-[46px] z-20 flex flex-col rounded-[14px] border border-line-2 bg-surface p-2 shadow-[0_28px_60px_rgba(0,0,0,0.7)] lg:left-0 lg:right-auto lg:w-[420px]"
		>
			<span className="px-3 pb-1.5 pt-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-2">
				{t("leaguePage.switcher.title")}
			</span>
			{items.map((item) => (
				<SwitcherOption key={item.id} item={item} />
			))}
			<Link
				href={LEAGUES_INDEX_HREF}
				className="mt-1.5 flex h-12 items-center justify-between border-t border-line px-3 text-sm font-semibold text-brand no-underline hover:text-ink"
			>
				{t("leaguePage.switcher.viewAll")}
				<ChevronRight size={16} strokeWidth={2.2} />
			</Link>
		</div>
	);
}

export function LeagueSwitcher({ items }: { items: LeagueSwitcherItemView[] }) {
	const t = useTranslations("org");
	const [open, setOpen] = useState(false);
	const ref = useDismiss(open, () => setOpen(false));
	if (items.length <= 1) return null;
	return (
		<div ref={ref} className="contents">
			<button
				type="button"
				onClick={() => setOpen((v) => !v)}
				aria-expanded={open}
				aria-controls="selector-liga"
				className={cn(
					"inline-flex h-9 items-center gap-2 rounded-[10px] border bg-surface px-3 text-[13px] font-semibold text-ink",
					open ? "border-brand" : "border-line-2",
				)}
			>
				<ArrowLeftRight size={16} strokeWidth={2} className="text-ink-2" />
				<span className="lg:hidden">{t("leaguePage.switcher.button")}</span>
				<span className="hidden lg:inline">{t("leaguePage.switcher.buttonLong")}</span>
				<ChevronDown
					size={14}
					strokeWidth={2.2}
					className={cn("transition-transform", open && "rotate-180")}
				/>
			</button>
			{open && <SwitcherPanel items={items} />}
		</div>
	);
}
