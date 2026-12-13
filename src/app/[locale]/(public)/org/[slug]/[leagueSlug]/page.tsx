/**
 * app/[locale]/(public)/org/[slug]/[leagueSlug]/page.tsx
 *
 * Página pública de una liga (mockup B1/B2 + selector E3,
 * docs/ORG-SITE-IMPLEMENTATION-PLAN.md §10.3/§16.4). Solo composición: los
 * datos los arma `getLeaguePageView` y la UI vive en `features/org-site`.
 */

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPublicLeague, getLatestStandings } from "@/entities/organization";
import { getOrgTheme } from "@/features/org-theming";
import { titleCase } from "@/shared/lib/normalize";
import { Link } from "@/shared/i18n/navigation";
import {
	getLeaguePageView,
	LeagueHero,
	LeaguePageShell,
	LeagueSidebar,
	buildLeagueTabs,
	type LeagueTabId,
} from "@/features/org-site";
import { buildTabsLabels, nextMatchday } from "./league-page-labels";
import ShareLeagueButton from "./ShareLeagueButton";
import TrialWarning from "./TrialWarning";
import { isAppLocale, defaultLocale } from "@/shared/i18n/config";
import { buildOrgLocaleAlternates, ogLocale } from "@/shared/i18n/seo";

const SCORERS_PAGE_SIZE = 10;
const HERO_ACTION_CLASS =
	"inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-line-2 bg-surface px-4 text-sm font-semibold text-ink transition hover:bg-surface-2 lg:w-auto lg:rounded-[14px] lg:px-[18px]";
const TAB_IDS: LeagueTabId[] = ["tabla", "goleadores", "jornada", "playoffs", "sancionados"];

type Props = {
	params: Promise<{ slug: string; leagueSlug: string; locale: string }>;
	searchParams: Promise<{ tab?: string; page?: string; q?: string }>;
};
export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { slug, leagueSlug, locale } = await params;
	const t = await getTranslations({ locale, namespace: "org" });
	const appLocale = isAppLocale(locale) ? locale : "es";
	const result = await getPublicLeague(slug, leagueSlug);
	if (!result) return { title: t("league.notFound") };
	const { org, league } = result;

	const title = `${titleCase(league.name)} — ${titleCase(org.name)}`;
	const description = t("league.description", {
		leagueName: titleCase(league.name),
		season: league.season,
	});

	// Next.js deduplica esta llamada con la del page — sin costo extra
	const { standings, jornada } = await getLatestStandings(league.id);

	const ogParams = new URLSearchParams({
		title: league.name,
		sub: `${titleCase(org.name)} · ${league.season}`,
		s1l: "Equipos",
		s1v: String(standings.length),
		...(jornada ? { s2l: "Jornada", s2v: `J${jornada}` } : {}),
	});
	// Tema de la org → OG tematizado (ver /api/og: edge, tema por params)
	const theme = await getOrgTheme(slug);
	if (theme) {
		ogParams.set("tp", theme.input.primary);
		ogParams.set("ta", theme.input.accent);
		ogParams.set("ts", theme.input.surface);
		ogParams.set("ti", theme.input.ink);
	}

	const ogImageUrl = `/api/og?${ogParams.toString()}`;
	// Canónica = subdominio, no /org/{slug}/{leagueSlug} (docs/SUBDOMINIOS-MULTITENANT.md §5).
	const alternates = buildOrgLocaleAlternates(appLocale, slug, `/${leagueSlug}`);

	return {
		title: `${title} · TalachaStats`,
		description,
		alternates,
		openGraph: {
			title: `${title} · TalachaStats`,
			description,
			url: alternates.canonical,
			images: [{ url: ogImageUrl, width: 1200, height: 630, alt: league.name }],
			type: "website",
			locale: ogLocale(appLocale),
		},
		twitter: {
			card: "summary_large_image",
			title: `${title} · TalachaStats`,
			description,
			images: [ogImageUrl],
		},
	};
}

export default async function LeaguePublicPage({ params, searchParams }: Props) {
	const { slug, leagueSlug, locale } = await params;
	const sp = await searchParams;
	setRequestLocale(locale);
	const result = await getPublicLeague(slug, leagueSlug);
	if (!result) notFound();
	const { org, league } = result;

	const page = Math.max(1, Number(sp.page) || 1);
	const query = sp.q?.trim() ?? "";
	const [t, tAnalysis, { view, scorers }] = await Promise.all([
		getTranslations("org"),
		getTranslations("analysis"),
		getLeaguePageView({
			orgId: org.id,
			league: { id: league.id, schedulingEnabled: league.schedulingEnabled },
			scorers: { q: query, page, pageSize: SCORERS_PAGE_SIZE },
		}),
	]);
	if (!view) notFound();

	// Relativa al mundo de la org (SIN /org/{slug}): el rewrite de host la antepone.
	const baseHref = `${locale === defaultLocale ? "" : `/${locale}`}/${leagueSlug}`;
	const totalPages = Math.max(1, Math.ceil(scorers.total / SCORERS_PAGE_SIZE));
	const tabs = buildLeagueTabs(
		view,
		{ rows: scorers.rows, page, totalPages, query, baseHref },
		buildTabsLabels(t, view.header.name),
	);
	const next = nextMatchday(view);
	// El análisis solo tiene sentido si la liga ya jugó algo; si no, el botón llevaría a un estado vacío.
	const hasPlayedMatches = view.standings.some((row) => row.played > 0);
	const initialTab = TAB_IDS.find((id) => id === sp.tab) ?? "tabla";

	return (
		<LeaguePageShell
			hero={
				<LeagueHero
					league={view.header}
					switcher={view.switcher}
					share={
						<>
							{hasPlayedMatches && (
								<Link href={`/${leagueSlug}/analisis`} className={HERO_ACTION_CLASS}>
									{tAnalysis("league.cta")}
								</Link>
							)}
							<ShareLeagueButton title={league.name} className={`${HERO_ACTION_CLASS} !text-ink`} />
						</>
					}
				/>
			}
			tabs={tabs}
			initialTab={initialTab}
			notice={org.status === "trial" ? <TrialWarning org={org} /> : null}
			sidebar={next || view.venue ? <LeagueSidebar next={next} venue={view.venue} /> : null}
		/>
	);
}
