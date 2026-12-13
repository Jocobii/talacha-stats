/**
 * org/[slug]/servicios/page.tsx — catálogo público de servicios de la organización.
 * Addon `site.services`: sin el módulo, o sin servicios activos, la página no existe (404).
 */

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPublicOrganization } from "@/entities/organization";
import { getOrgEntitlements } from "@/features/entitlements";
import {
	getOrgServicesView,
	mapOrgSiteFeatures,
	ServicesPage,
	type ServicesPageLabels,
} from "@/features/org-site";
import { isAppLocale } from "@/shared/i18n/config";
import { buildOrgLocaleAlternates } from "@/shared/i18n/seo";
import { titleCase } from "@/shared/lib/normalize";

type Props = { params: Promise<{ slug: string; locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { slug, locale } = await params;
	const t = await getTranslations({ locale, namespace: "org" });
	const appLocale = isAppLocale(locale) ? locale : "es";
	const org = await getPublicOrganization(slug);
	if (!org) return { title: t("notFound") };
	return {
		title: `${t("servicesPage.title")} · ${titleCase(org.name)} — TalachaStats`,
		description: t("servicesPage.metaDescription", { org: titleCase(org.name) }),
		alternates: buildOrgLocaleAlternates(appLocale, slug, "/servicios"),
	};
}

export default async function OrgServicesRoute({ params }: Props) {
	const { slug, locale } = await params;
	setRequestLocale(locale);
	const t = await getTranslations("org");
	const org = await getPublicOrganization(slug);
	if (!org) notFound();

	const features = mapOrgSiteFeatures(await getOrgEntitlements(org.id));
	const services = await getOrgServicesView(org.id, features, (service) =>
		t("services.message", { org: org.name, service }),
	);
	if (services.length === 0) notFound();

	const labels: ServicesPageLabels = {
		title: t("servicesPage.title"),
		subtitle: t("servicesPage.subtitle", { org: titleCase(org.name) }),
		ask: t("site.services.ask"),
	};

	return <ServicesPage services={services} labels={labels} />;
}
