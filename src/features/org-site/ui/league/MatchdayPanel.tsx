"use client";

/**
 * features/org-site/ui/league/MatchdayPanel.tsx
 *
 * Pestaña "Jornada" (mockup B1/B2): chips J1…Jn (la activa en color de
 * marca, la próxima marcada), resumen de la jornada y sus partidos. Abre en
 * la última jornada jugada (`defaultIndex` del mapper).
 */

import { useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/cn";
import type { MatchdayView, MatchdaysView } from "../../league-page-types";
import { MatchCardMobile, MatchRowDesktop } from "./MatchRows";

const CHIP = "inline-flex h-10 shrink-0 items-center rounded-full border px-3.5 text-xs lg:px-4";

function chipLabel(md: MatchdayView, t: ReturnType<typeof useTranslations>) {
	return md.isPlayoff ? t("playoff") : t("chip", { number: md.number });
}

function Chips({
	items,
	selected,
	onPick,
}: {
	items: MatchdayView[];
	selected: number;
	onPick: (i: number) => void;
}) {
	const t = useTranslations("org.leaguePage.matchday");
	return (
		<div className="flex gap-1.5 overflow-x-auto [scrollbar-width:none] lg:flex-wrap">
			{items.map((md, i) => (
				<button
					key={md.id}
					type="button"
					aria-current={i === selected ? "true" : undefined}
					onClick={() => onPick(i)}
					className={cn(
						CHIP,
						i === selected
							? "border-brand bg-brand font-bold text-pitch"
							: "border-line bg-surface-2 font-medium",
						i !== selected && (md.isNext ? "text-ink-2" : "text-[#d4d4d4]"),
					)}
				>
					{chipLabel(md, t)}
					{md.isNext && <span className="hidden lg:inline">&nbsp;· {t("next")}</span>}
				</button>
			))}
		</div>
	);
}

function DesktopCard({ md }: { md: MatchdayView }) {
	const t = useTranslations("org.leaguePage.matchday");
	const header = md.isPlayoff
		? t("headerPlayoff", { date: md.dateLabel })
		: t("header", { number: md.number, date: md.dateLabel });
	return (
		<div className="hidden overflow-hidden rounded-[14px] border border-line bg-surface lg:block">
			<div className="flex justify-between border-b border-line px-[18px] py-3.5">
				<span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-2">
					{header}
				</span>
				<span className="text-xs text-ink-2">
					{t("summary", { count: md.matchCount, goals: md.goals })}
				</span>
			</div>
			{[...md.matches, ...md.makeups].map((m) => (
				<MatchRowDesktop key={m.id} match={m} />
			))}
		</div>
	);
}

function MobileList({ md }: { md: MatchdayView }) {
	const eyebrow = md.venueLabel ? `${md.dateLabel} · ${md.venueLabel}` : md.dateLabel;
	return (
		<div className="flex flex-col gap-3 lg:hidden">
			<span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-2">
				{eyebrow}
			</span>
			{[...md.matches, ...md.makeups].map((m) => (
				<MatchCardMobile key={m.id} match={m} />
			))}
		</div>
	);
}

export function MatchdayPanel({ view, emptyText }: { view: MatchdaysView; emptyText: string }) {
	const [selected, setSelected] = useState(view.defaultIndex);
	const md = view.items[selected];
	if (!md)
		return (
			<p className="rounded-[14px] border border-line bg-surface p-6 text-center text-sm text-ink-2">
				{emptyText}
			</p>
		);
	return (
		<div className="flex flex-col gap-3 lg:gap-4">
			<Chips items={view.items} selected={selected} onPick={setSelected} />
			<MobileList md={md} />
			<DesktopCard md={md} />
		</div>
	);
}
