/**
 * org/[slug]/ligas/page.tsx — índice de ligas de la organización (plan §16).
 * Destino del menú "Ligas" cuando la org tiene 2+ ligas.
 */

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPublicOrganization } from "@/entities/organization";
import {
	getLeaguesIndexView,
	LeaguesIndexPage,
	type LeaguesIndexLabels,
} from "@/features/org-site";
import { titleCase } from "@/shared/lib/normalize";
import { isAppLocale } from "@/shared/i18n/config";
import { buildOrgLocaleAlternates } from "@/shared/i18n/seo";

type Props = { params: Promise<{ slug: string; locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { slug, locale } = await params;
	const t = await getTranslations({ locale, namespace: "org" });
	const appLocale = isAppLocale(locale) ? locale : "es";
	const org = await getPublicOrganization(slug);
	if (!org) return { title: t("notFound") };
	return {
		title: `${t("leaguesIndex.title")} · ${titleCase(org.name)} — TalachaStats`,
		alternates: buildOrgLocaleAlternates(appLocale, slug, "/ligas"),
	};
}

export default async function OrgLeaguesIndexRoute({ params }: Props) {
	const { slug, locale } = await params;
	setRequestLocale(locale);
	const t = await getTranslations("org");
	const org = await getPublicOrganization(slug);
	if (!org) notFound();

	const view = await getLeaguesIndexView(org.id);
	const leagues = t.raw("site.leagues") as LeaguesIndexLabels["leagues"];
	const labels: LeaguesIndexLabels = {
		...(t.raw("leaguesIndex") as LeaguesIndexLabels),
		leagues: { ...leagues, orgName: titleCase(org.name) },
	};

	return <LeaguesIndexPage view={view} labels={labels} />;
}
