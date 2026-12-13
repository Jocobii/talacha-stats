/**
 * org/[slug]/analisis/page.tsx — entrada al análisis pre-partido a nivel organización.
 * El análisis es por liga (los equipos solo se enfrentan dentro de una): siempre
 * redirige a `/{primera-liga}/analisis`, donde las pastillas permiten cambiar de liga.
 * Destino del menú "Análisis" cuando la org tiene 2+ ligas. No se indexa.
 */

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPublicOrganization } from "@/entities/organization";
import { getLeaguesIndexView } from "@/features/org-site";
import { redirect } from "@/shared/i18n/navigation";
import { titleCase } from "@/shared/lib/normalize";

type Props = { params: Promise<{ slug: string; locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { slug, locale } = await params;
	const t = await getTranslations({ locale, namespace: "org" });
	const org = await getPublicOrganization(slug);
	if (!org) return { title: t("notFound") };
	return {
		title: `${t("analysisIndex.title")} · ${titleCase(org.name)} — TalachaStats`,
		robots: { index: false, follow: true },
	};
}

export default async function OrgAnalysisIndexRoute({ params }: Props) {
	const { slug, locale } = await params;
	setRequestLocale(locale);
	const t = await getTranslations("org");
	const org = await getPublicOrganization(slug);
	if (!org) notFound();

	// El análisis es por liga: se entra por la primera; las pastillas del selector cambian de liga.
	const view = await getLeaguesIndexView(org.id);
	const first = view.playing.find((l) => l.slug !== null);
	if (first) redirect({ href: `/${first.slug}/analisis`, locale });

	return (
		<div className="mx-auto flex w-full max-w-[1280px] flex-col gap-8 px-5 py-8 pb-16 sm:px-7">
			<header>
				<h1 className="font-display font-black text-3xl uppercase tracking-tight text-ink">
					{t("analysisIndex.title")}
				</h1>
				<p className="mt-1 text-sm text-ink-3">{t("analysisIndex.empty")}</p>
			</header>
		</div>
	);
}
