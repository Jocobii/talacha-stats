import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPublicOrganization } from "@/entities/organization";
import { getOrgEntitlements } from "@/features/entitlements";
import { getOrgTheme } from "@/features/org-theming";
import {
	getOrgHomeView,
	getOrgServicesView,
	mapOrgSiteFeatures,
	HERO_SEARCH_INPUT_ID,
	OrgHomeSite,
	type OrgHomeSiteLabels,
} from "@/features/org-site";
import { GlobalSearch } from "@/features/global-search";
import TrialWarning from "./[leagueSlug]/TrialWarning";
import { buildVenueCardLabels } from "./build-venue-card-labels";
import { isAppLocale } from "@/shared/i18n/config";
import { buildOrgLocaleAlternates, ogLocale } from "@/shared/i18n/seo";
import { getRootDomain } from "@/shared/tenant/host";

type Props = {
	params: Promise<{ slug: string; locale: string }>;
};

type Translator = Awaited<ReturnType<typeof getTranslations>>;

/** Arma los labels del home (Fase 4) desde el namespace `org.site.*`.
 * `t.raw("site")` trae todo el subárbol tal cual (strings planos). Las canchas son la
 * excepción: su plural, el precio "Desde" y las amenidades se resuelven con `t()` en
 * `buildVenueCardLabels` (compartido con `/canchas`). */
function buildOrgHomeSiteLabels(t: Translator): OrgHomeSiteLabels {
	const site = t.raw("site") as Omit<OrgHomeSiteLabels, "venues"> & {
		venues: { title: string };
	};
	return { ...site, venues: { title: site.venues.title, ...buildVenueCardLabels(t) } };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { slug, locale } = await params;
	const t = await getTranslations({ locale, namespace: "org" });
	const appLocale = isAppLocale(locale) ? locale : "es";
	const org = await getPublicOrganization(slug);
	if (!org) return { title: t("notFound") };

	const totalTeams = org.leagues.reduce((acc, l) => acc + l.teams.length, 0);
	const description = `Hub de ${org.name} en TalachaStats. ${org.leagues.length} liga${org.leagues.length !== 1 ? "s" : ""} activa${org.leagues.length !== 1 ? "s" : ""} en ${org.city}.`;

	const ogParams = new URLSearchParams({
		title: org.name,
		sub: `${org.city} · ${org.leagues.length} liga${org.leagues.length !== 1 ? "s" : ""}`,
		s1l: "Ligas",
		s1v: String(org.leagues.length),
		s2l: "Equipos",
		s2v: String(totalTeams),
	});

	// Tema de la org → el OG sale con sus colores (/api/og es edge, sin DB:
	// el tema viaja por params y se deriva allá con buildThemeTokens)
	const theme = await getOrgTheme(slug);
	if (theme) {
		ogParams.set("tp", theme.input.primary);
		ogParams.set("ta", theme.input.accent);
		ogParams.set("ts", theme.input.surface);
		ogParams.set("ti", theme.input.ink);
	}

	const ogImageUrl = `/api/og?${ogParams.toString()}`;
	// Canónica = subdominio, no /org/{slug} (docs/SUBDOMINIOS-MULTITENANT.md §5).
	const alternates = buildOrgLocaleAlternates(appLocale, slug, "/");

	return {
		title: `${org.name} — TalachaStats`,
		description,
		alternates,
		openGraph: {
			title: `${org.name} — TalachaStats`,
			description,
			url: alternates.canonical,
			images: [{ url: ogImageUrl, width: 1200, height: 630, alt: org.name }],
			type: "website",
			locale: ogLocale(appLocale),
		},
		twitter: {
			card: "summary_large_image",
			title: `${org.name} — TalachaStats`,
			description,
			images: [ogImageUrl],
		},
	};
}

export default async function OrgPublicPage({ params }: Props) {
	const { slug, locale } = await params;
	setRequestLocale(locale);
	const t = await getTranslations("org");
	const org = await getPublicOrganization(slug);
	if (!org) notFound();

	const features = mapOrgSiteFeatures(await getOrgEntitlements(org.id));
	const [view, services] = await Promise.all([
		getOrgHomeView(org, features, {
			rentalFor: (venue) => t("venues.rentMessage", { org: org.name, venue }),
			registerFor: (league) =>
				league
					? t("heroMessages.register", { org: org.name, league })
					: t("heroMessages.registerGeneric", { org: org.name }),
			contact: t("whatsapp.message", { org: org.name }),
		}),
		getOrgServicesView(org.id, features, (service) =>
			t("services.message", { org: org.name, service }),
		),
	]);

	return (
		<OrgHomeSite
			view={view}
			services={services}
			labels={buildOrgHomeSiteLabels(t)}
			orgDomain={`${slug}.${getRootDomain()}`}
			trialBanner={org.status === "trial" ? <TrialWarning org={org} /> : undefined}
			search={
				<GlobalSearch
					orgSlug={slug}
					inputId={HERO_SEARCH_INPUT_ID}
					placeholder={t("site.hero.search.placeholder")}
					suggestions={{
						label: t("site.hero.search.suggestions"),
						terms: view.hero.searchSuggestions,
					}}
					minCharsLabel={t("home.universalSearch.minChars")}
					labels={{
						noResults: t("home.universalSearch.noResults"),
						loading: t("home.universalSearch.loading"),
						kindGroups: {
							team: t("home.universalSearch.kindTeam"),
							league: t("home.universalSearch.kindLeague"),
							player: t("home.universalSearch.kindPlayer"),
							suspension: t("home.universalSearch.kindSuspension"),
							venue: t("home.universalSearch.kindVenue"),
						},
					}}
				/>
			}
		/>
	);
}
