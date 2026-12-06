"use client";

/**
 * app/(public)/org/[slug]/[leagueSlug]/MatchdayUpdatedBanner.tsx
 *
 * Banner "sorteo actualizado hace N" de la vista de jornada (extraído de
 * MatchdayPublicView.tsx en la Fase 9, docs/ORG-SITE-IMPLEMENTATION-PLAN.md
 * §15, para respetar el límite de 150 líneas/archivo — §3.5 AGENTS.md).
 */

import { AlertCircle } from "lucide-react";
import { useTranslations } from "next-intl";

function timeAgo(date: Date, t: ReturnType<typeof useTranslations>): string {
	const diffMs = Date.now() - date.getTime();
	const diffH = Math.floor(diffMs / (1000 * 60 * 60));
	if (diffH < 1) return t("matchdayView.timeAgo.lessThanHour");
	if (diffH === 1) return t("matchdayView.timeAgo.oneHour");
	if (diffH < 24) return t("matchdayView.timeAgo.hours", { count: diffH });
	const diffD = Math.floor(diffH / 24);
	if (diffD === 1) return t("matchdayView.timeAgo.oneDay");
	return t("matchdayView.timeAgo.days", { count: diffD });
}

export function RecentlyUpdatedBanner({ lastConfirmedAt }: { lastConfirmedAt: Date }) {
	const t = useTranslations("org");
	return (
		<div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-amber/8 border border-amber/20 text-[12px] text-amber">
			<AlertCircle size={13} className="shrink-0" />
			<span>
				{t("matchdayView.updated")}{" "}
				<span className="font-semibold">{timeAgo(lastConfirmedAt, t)}</span>
			</span>
		</div>
	);
}
