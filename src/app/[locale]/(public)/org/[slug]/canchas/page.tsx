/**
 * org/[slug]/canchas/page.tsx — canchas en renta de la organización.
 * Addon `site.venue_rentals`: sin el módulo, o sin canchas rentables, la página no existe (404).
 */

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPublicOrganization } from "@/entities/organization";
import { getOrgEntitlements } from "@/features/entitlements";
import {
	getOrgRentalsView,
	mapOrgSiteFeatures,
	RentalVenuesPage,
	type RentalVenuesPageLabels,
} from "@/features/org-site";
import { isAppLocale } from "@/shared/i18n/config";
import { buildOrgLocaleAlternates } from "@/shared/i18n/seo";
import { titleCase } from "@/shared/lib/normalize";
import { buildVenueCardLabels } from "../build-venue-card-labels";

type Props = { params: Promise<{ slug: string; locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { slug, locale } = await params;
	const t = await getTranslations({ locale, namespace: "org" });
	const appLocale = isAppLocale(locale) ? locale : "es";
	const org = await getPublicOrganization(slug);
	if (!org) return { title: t("notFound") };
	return {
		title: `${t("rentalsPage.title")} · ${titleCase(org.name)} — TalachaStats`,
		description: t("rentalsPage.metaDescription", { org: titleCase(org.name) }),
		alternates: buildOrgLocaleAlternates(appLocale, slug, "/canchas"),
	};
}

export default async function OrgRentalsRoute({ params }: Props) {
	const { slug, locale } = await params;
	setRequestLocale(locale);
	const t = await getTranslations("org");
	const org = await getPublicOrganization(slug);
	if (!org) notFound();

	const features = mapOrgSiteFeatures(await getOrgEntitlements(org.id));
	const venues = await getOrgRentalsView(org.id, features, (venue) =>
		t("venues.rentMessage", { org: org.name, venue }),
	);
	if (venues.length === 0) notFound();

	const labels: RentalVenuesPageLabels = {
		title: t("rentalsPage.title"),
		subtitle: t("rentalsPage.subtitle", { org: titleCase(org.name) }),
		...buildVenueCardLabels(t),
	};

	return <RentalVenuesPage venues={venues} labels={labels} />;
}
