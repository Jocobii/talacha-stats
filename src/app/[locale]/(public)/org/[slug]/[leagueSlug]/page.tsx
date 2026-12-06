import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Trophy, Target, ShieldAlert } from "lucide-react";
import {
	getPublicLeague,
	getPublicLeagueHeader,
	getLatestStandings,
	searchTopScorers,
	getPublicMatchdays,
	getLeagueZones,
} from "@/entities/organization";
import { getPublicActiveSuspensions } from "@/entities/suspension/queries";
import { getOrgTheme } from "@/features/org-theming";
import { db } from "@/db";
import { playoffBrackets } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import type { PublicBracket } from "./PublicBracketView";
import { titleCase } from "@/shared/lib/normalize";
import {
	mapLeagueCard,
	LeagueHeader,
	LeagueStandingsTable,
	type LeagueHeaderLabels,
} from "@/features/org-site";
import ShareLeagueButton from "./ShareLeagueButton";
import ScorersSearchBar from "./ScorersSearchBar";
import ScorersTable from "./ScorersTable";
import SuspendedList from "./SuspendedList";
import TrialWarning from "./TrialWarning";
import LeaguePublicTabs from "./LeaguePublicTabs";
import { isAppLocale, defaultLocale } from "@/shared/i18n/config";
import { buildOrgLocaleAlternates, ogLocale } from "@/shared/i18n/seo";

const SCORERS_PAGE_SIZE = 10;

type Props = {
	params: Promise<{ slug: string; leagueSlug: string; locale: string }>;
	searchParams: Promise<{ tab?: string; page?: string; q?: string }>;
};
type Translator = Awaited<ReturnType<typeof getTranslations>>;

/** Labels de `LeagueHeader` (Fase 7, §10.3.1) — reusa tal cual las claves
 * `org.site.leagues.*` ya creadas en la Fase 4 para las tarjetas del home
 * (mismo matchday/leader/topScorer/status): ningún texto nuevo. */
function buildLeagueHeaderLabels(t: Translator): LeagueHeaderLabels {
	return {
		breadcrumbLigas: t("nav.ligas"),
		matchday: t("site.leagues.matchday"),
		leader: t("site.leagues.leader"),
		topScorer: t("site.leagues.topScorer"),
		status: t.raw("site.leagues.status"),
	};
}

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
	const t = await getTranslations("org");
	const result = await getPublicLeague(slug, leagueSlug);
	if (!result) notFound();

	const { org, league } = result;

	const scorersPage = Math.max(1, Number(sp.page) || 1);
	const scorersQuery = sp.q?.trim() ?? "";
	const validTabs = ["tabla", "goleadores", "jornada", "playoffs", "sancionados"] as const;
	const initialTab = validTabs.includes(sp.tab as (typeof validTabs)[number])
		? (sp.tab as (typeof validTabs)[number])
		: "tabla";

	// Fetch paralelo — matchdays solo si schedulingEnabled. Goleadores se trae
	// YA paginado/filtrado desde DB (searchTopScorers) — nunca "traer todo y
	// filtrar en memoria" (ver ScorersSearchBar.tsx / ScorersTable.tsx).
	const [
		{ standings },
		scorersResult,
		matchdays,
		zones,
		bracketRows,
		suspensions,
		leagueHeaderDto,
	] = await Promise.all([
		getLatestStandings(league.id),
		searchTopScorers(league.id, {
			q: scorersQuery,
			page: scorersPage,
			pageSize: SCORERS_PAGE_SIZE,
		}),
		league.schedulingEnabled ? getPublicMatchdays(league.id) : Promise.resolve([]),
		getLeagueZones(league.id),
		db.query.playoffBrackets.findMany({
			where: eq(playoffBrackets.leagueId, league.id),
			orderBy: [asc(playoffBrackets.createdAt)],
			with: {
				slots: {
					with: {
						homeTeam: { columns: { id: true, name: true } },
						awayTeam: { columns: { id: true, name: true } },
						winner: { columns: { id: true, name: true } },
					},
				},
			},
		}),
		getPublicActiveSuspensions(league.id),
		getPublicLeagueHeader(league.id),
	]);

	const { rows: scorers, total: scorersTotal } = scorersResult;
	// `getPublicLeague` ya resolvió 404 arriba — si la liga existe, su propio
	// encabezado (mismo criterio §6.4) siempre existe (Fase 7, §10.3.1).
	const leagueCardView = leagueHeaderDto ? mapLeagueCard(leagueHeaderDto) : null;

	const brackets: PublicBracket[] = bracketRows.map((b) => ({
		id: b.id,
		zoneName: b.zoneName,
		zoneColor: b.zoneColor,
		slots: b.slots
			.sort((a, b) => a.round - b.round || a.slotIndex - b.slotIndex)
			.map((s) => ({
				id: s.id,
				round: s.round,
				slotIndex: s.slotIndex,
				isThirdPlace: s.isThirdPlace,
				isBye: s.isBye,
				homeTeam: s.homeTeam ?? null,
				awayTeam: s.awayTeam ?? null,
				winner: s.winner ?? null,
			})),
	}));

	const hasStandings = standings.length > 0;
	const hasSuspensions = suspensions.length > 0;
	// La sección de goleadores muestra su propio empty state según el caso
	// (liga sin goleadores vs. sin resultados para la búsqueda) — ver abajo.

	// Relativa al mundo de la org (SIN prefijo /org/{slug}): proxy.ts ya lo
	// antepone via el rewrite de host (docs/SUBDOMINIOS-MULTITENANT.md §2.2).
	const localePath = locale === defaultLocale ? "" : `/${locale}`;
	const scorersBaseHref = `${localePath}/${leagueSlug}`;

	// ── Sección de posiciones (pasada como slot al tab) — restyle Fase 7
	// (§10.3.2): leyenda de zonas + escudos + GF/GC/DG, ver LeagueStandingsTable.
	const standingsSection = (
		<section>
			<SectionHeader
				icon={<Trophy size={16} strokeWidth={2} className="text-brand-ink" />}
				title={t("league.sections.standings")}
			/>
			{!hasStandings ? (
				<EmptyState text={t("league.emptyStandings")} />
			) : (
				<LeagueStandingsTable standings={standings} zones={zones} />
			)}
		</section>
	);

	// ── Sección de goleadores (paginada server-side, AdminTable) ─────────────
	const scorersSection = (
		<section className="space-y-3">
			<SectionHeader
				icon={<Target size={16} strokeWidth={2} className="text-brand-ink" />}
				title={t("league.sections.scorers")}
			/>
			<ScorersSearchBar />
			<ScorersTable
				scorers={scorers}
				page={scorersPage}
				pageSize={SCORERS_PAGE_SIZE}
				total={scorersTotal}
				baseHref={scorersBaseHref}
				extraParams={{ tab: "goleadores", ...(scorersQuery ? { q: scorersQuery } : {}) }}
				emptyMessage={scorersQuery ? t("scorer.noResults") : t("league.emptyScorers")}
			/>
		</section>
	);

	// ── Sección de sancionados (tab de fácil acceso) ─────────────────────────
	const suspensionsSection = (
		<section>
			<SectionHeader
				icon={<ShieldAlert size={16} strokeWidth={2} className="text-brand-ink" />}
				title={t("league.tabs.suspended")}
			/>
			{!hasSuspensions ? (
				<EmptyState text={t("league.emptySuspensions")} />
			) : (
				<SuspendedList suspensions={suspensions} />
			)}
		</section>
	);

	return (
		<div className="text-ink flex flex-col flex-1 bg-pitch">
			{/* ── Header (Fase 7, §10.3.1) ── */}
			<div className="px-5 pt-8 pb-6 max-w-lg mx-auto w-full">
				{leagueCardView ? (
					<LeagueHeader
						league={leagueCardView}
						labels={buildLeagueHeaderLabels(t)}
						share={<ShareLeagueButton title={league.name} />}
					/>
				) : (
					// Fallback defensivo — no debería alcanzarse: getPublicLeague ya
					// resolvió 404 arriba si la liga no existe.
					<div className="flex items-start justify-between gap-3">
						<h1 className="font-display font-black text-3xl uppercase tracking-tight leading-tight">
							{league.name}
						</h1>
						<ShareLeagueButton title={league.name} />
					</div>
				)}
			</div>

			{org.status === "trial" && <TrialWarning org={org} />}

			{/* ── Contenido con tabs ── */}
			<div className="flex-1 bg-surface rounded-t-3xl px-4 pt-5 pb-16">
				<div className="max-w-lg mx-auto">
					<LeaguePublicTabs
						schedulingEnabled={league.schedulingEnabled}
						matchdays={matchdays}
						standingsSection={standingsSection}
						scorersSection={scorersSection}
						brackets={brackets}
						suspensionsSection={suspensionsSection}
						hasSuspensions={hasSuspensions}
						initialTab={initialTab}
					/>
				</div>
			</div>
		</div>
	);
}

// ── Pequeños helpers de UI ─────────────────────────────────────────────────────

function SectionHeader({ icon, title }: { icon: React.ReactNode; title: string }) {
	return (
		<div className="flex items-center gap-2 mb-3">
			{icon}
			<h2 className="text-xs font-bold text-ink-3 uppercase tracking-widest">{title}</h2>
		</div>
	);
}

function EmptyState({ text }: { text: string }) {
	return (
		<div className="bg-surface-2 border border-line rounded-2xl p-6 text-center text-ink-3 text-sm">
			{text}
		</div>
	);
}
