/**
 * app/[locale]/(public)/org/[slug]/[leagueSlug]/analisis/page.tsx
 *
 * Análisis pre-partido de una liga, en el subdominio de su organización
 * (docs/ANALISIS-PREPARTIDO-V2.md). Solo composición: el cálculo (con caché) vive
 * en `features/narrator-analysis`. No se indexa: son combinaciones libres de equipos.
 */

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import { getPublicLeague } from "@/entities/organization";
import { getOrgTheme } from "@/features/org-theming";
import {
	LeaguePills,
	MatchupSelector,
	NarratorTab,
	TechnicalTab,
	ReportContext,
	ReportHeader,
	mapReportView,
	resolveReportParams,
	type LeaguePill,
	type SelectorLabels,
} from "@/features/narrator-analysis";
import { getLeaguesIndexView } from "@/features/org-site";
import {
	getAnalysisPageView,
	type AnalysisPageView,
} from "@/features/narrator-analysis/lib/get-analysis-page-view";
import { checklistStorageKey } from "@/features/narrator-analysis/lib/checklist";
import type { SelectionNotice } from "@/features/narrator-analysis/lib/resolve-matchup-selection";
import { Link } from "@/shared/i18n/navigation";
import { shortLeagueName } from "@/shared/lib/league-name";
import { titleCase } from "@/shared/lib/normalize";

type Props = {
	params: Promise<{ slug: string; leagueSlug: string; locale: string }>;
	searchParams: Promise<{
		a?: string;
		b?: string;
		editar?: string | string[];
		vista?: string | string[];
		yo?: string | string[];
	}>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
	const { slug, leagueSlug, locale } = await params;
	const { a, b, ...rest } = await searchParams;
	const { editing } = resolveReportParams(rest);
	const t = await getTranslations({ locale, namespace: "analysis" });
	const result = await getPublicLeague(slug, leagueSlug);
	if (!result) return { robots: { index: false, follow: false } };

	const league = titleCase(result.league.name);
	const view = await getAnalysisPageView(result.league.id, a, b, editing);
	const title =
		view.kind === "report"
			? t("league.meta.title", {
					teamA: view.analysis.teamA.team.name,
					teamB: view.analysis.teamB.team.name,
					league,
				})
			: t("league.meta.titleDefault", { league });

	const og = new URLSearchParams({
		title,
		sub: `${titleCase(result.org.name)} · ${result.league.season}`,
	});
	const theme = await getOrgTheme(slug);
	if (theme) {
		og.set("tp", theme.input.primary);
		og.set("ta", theme.input.accent);
		og.set("ts", theme.input.surface);
		og.set("ti", theme.input.ink);
	}

	return {
		title: `${title} · TalachaStats`,
		description: t("league.meta.description", { league }),
		// Combinaciones libres de equipos: no hay nada que indexar (decisión D3).
		robots: { index: false, follow: true },
		openGraph: { title, images: [{ url: `/api/og?${og.toString()}`, width: 1200, height: 630 }] },
	};
}

export default async function LeagueAnalysisPage({ params, searchParams }: Props) {
	const { slug, leagueSlug, locale } = await params;
	const { a, b, ...rest } = await searchParams;
	const reportParams = resolveReportParams(rest);
	setRequestLocale(locale);

	const result = await getPublicLeague(slug, leagueSlug);
	if (!result) notFound();
	const { org, league } = result;

	const basePath = `/${leagueSlug}/analisis`;
	const [t, view, leagues] = await Promise.all([
		getTranslations("analysis"),
		getAnalysisPageView(league.id, a, b, reportParams.editing),
		getLeaguesIndexView(org.id),
	]);
	const pills = buildLeaguePills(leagues.playing, leagueSlug);

	return (
		<div className="max-w-2xl mx-auto w-full px-4 pb-8 space-y-4 text-ink">
			{view.kind === "report" ? (
				<ReportBody view={view} params={reportParams} basePath={basePath} />
			) : (
				<div className="pt-8 space-y-5">
					<header className="space-y-2">
						<Link
							href={`/${leagueSlug}`}
							className="inline-flex items-center gap-1.5 text-ink-3 hover:text-ink text-sm transition"
						>
							<ArrowLeft size={16} strokeWidth={2} />
							{t("league.back", { league: titleCase(league.name) })}
						</Link>
						<h1 className="font-display font-black text-3xl uppercase tracking-wide leading-none">
							{t("league.title")}
						</h1>
						<p className="text-ink-2 text-sm">
							{view.kind === "select" ? t("league.selector.subtitle") : t("league.subtitle")}
						</p>
					</header>
					{pills.length >= 2 && (
						<LeaguePills pills={pills} ariaLabel={t("league.selector.leaguesAria")} />
					)}
					{view.kind === "empty" ? (
						<EmptyState title={t("league.emptyTitle")} body={t("league.emptyBody")} />
					) : (
						<SelectBody view={view} basePath={basePath} t={t} />
					)}
				</div>
			)}
		</div>
	);
}

type Translator = Awaited<ReturnType<typeof getTranslations>>;
type SelectView = Extract<AnalysisPageView, { kind: "select" }>;
type ReportPageView = Extract<AnalysisPageView, { kind: "report" }>;

function SelectBody({ view, basePath, t }: { view: SelectView; basePath: string; t: Translator }) {
	const notice = noticeText(t, view);
	return (
		<>
			{notice && (
				<p role="alert" className="text-sm text-rose">
					{notice}
				</p>
			)}
			<MatchupSelector
				key={`${view.teamA}-${view.teamB}`}
				teams={view.teams}
				initialA={view.teamA}
				initialB={view.teamB}
				basePath={basePath}
				labels={selectorLabels(t)}
			/>
		</>
	);
}

function ReportBody({
	view,
	params,
	basePath,
}: {
	view: ReportPageView;
	params: ReturnType<typeof resolveReportParams>;
	basePath: string;
}) {
	const report = mapReportView(view.analysis, params, view.context);
	return (
		<>
			<ReportHeader
				header={report.header}
				params={params}
				basePath={basePath}
				teamA={view.teamA}
				teamB={view.teamB}
			/>
			<ReportContext header={report.header} />
			{report.narrator && (
				<NarratorTab
					view={report.narrator}
					header={report.header}
					storageKey={checklistStorageKey(basePath, view.teamA, view.teamB)}
				/>
			)}
			{report.technical && (
				<TechnicalTab
					view={report.technical}
					basePath={basePath}
					teamA={view.teamA}
					teamB={view.teamB}
				/>
			)}
		</>
	);
}

function EmptyState({ title, body }: { title: string; body: string }) {
	return (
		<div className="bg-pitch border border-line rounded-2xl p-8 text-center space-y-1">
			<p className="font-semibold text-ink">{title}</p>
			<p className="text-sm text-ink-3">{body}</p>
		</div>
	);
}

function noticeText(
	t: Awaited<ReturnType<typeof getTranslations>>,
	view: AnalysisPageView,
): string | null {
	if (view.kind !== "select") return null;
	const notice: SelectionNotice = view.notice;
	if (notice === "sameTeam") return t("league.noticeSameTeam");
	if (notice === "invalidTeam") return t("league.noticeInvalidTeam");
	return null;
}

function buildLeaguePills(
	playing: Awaited<ReturnType<typeof getLeaguesIndexView>>["playing"],
	currentSlug: string,
): LeaguePill[] {
	return playing.flatMap((l) =>
		l.slug
			? [
					{
						id: l.id,
						label: shortLeagueName(l.name),
						href: `/${l.slug}/analisis`,
						active: l.slug === currentSlug,
					},
				]
			: [],
	);
}

function selectorLabels(t: Awaited<ReturnType<typeof getTranslations>>): SelectorLabels {
	return {
		teamA: t("league.selector.teamA"),
		teamB: t("league.selector.teamB"),
		emptySlot: t("league.selector.emptySlot"),
		swap: t("league.selector.swap"),
		submit: t("league.selector.submit"),
		hintPickA: t("league.selector.hintPickA"),
		hintPickB: t("league.selector.hintPickB"),
		hintReady: t("league.selector.hintReady"),
		searchLabel: t("league.selector.searchLabel"),
		searchPlaceholder: t("league.selector.searchPlaceholder"),
		noResults: t("league.selector.noResults"),
		teamsList: t("league.selector.teamsList"),
		ptsSuffix: t("league.selector.ptsSuffix"),
	};
}
