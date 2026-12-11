/**
 * org/[slug]/reglamento/page.tsx
 *
 * Página de reglamento completo del "sitio" público de la org (Fase 6,
 * docs/ORG-SITE-IMPLEMENTATION-PLAN.md §10.2). Desbloquea el link
 * "Reglamento" del nav (antes "Pronto" — ver org-nav.ts, Fase 5).
 *
 * Reusa `getRulesPageView` + `RulesPage` de `features/org-site` (mismo
 * `RulesView` que ya arma el reglamento en corto del home, §7.3 — ningún
 * mapper nuevo). `buildRulesPageLabels` sigue el mismo patrón que
 * `buildOrgHomeSiteLabels` en `../page.tsx`: `t.raw("site.rules.page")` trae
 * el subárbol tal cual, con los campos que dependen de un número real
 * (`cards.yellow/red/blueTemp`, `reinforcements.limited`) sobreescritos con
 * `t()` + el plural ICU resuelto por caso.
 */

import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPublicOrganization } from "@/entities/organization";
import { getRulesPageView, RulesPage, type RulesPageLabels } from "@/features/org-site";
import { titleCase } from "@/shared/lib/normalize";
import { isAppLocale } from "@/shared/i18n/config";
import { buildOrgLocaleAlternates } from "@/shared/i18n/seo";
import ShareButton from "@/shared/ui/ShareButton";

type Props = { params: Promise<{ slug: string; locale: string }> };
type Translator = Awaited<ReturnType<typeof getTranslations>>;

function buildRulesPageLabels(t: Translator): RulesPageLabels {
	const page = t.raw("site.rules.page") as Omit<RulesPageLabels, "cards" | "reinforcements"> & {
		cards: Omit<RulesPageLabels["cards"], "yellow" | "red" | "blueTemp">;
		reinforcements: Omit<RulesPageLabels["reinforcements"], "limited">;
	};
	return {
		...page,
		cards: {
			...page.cards,
			yellow: (n: number) => t("site.rules.page.cards.yellow", { n }),
			red: (n: number) => t("site.rules.page.cards.red", { n }),
			blueTemp: (n: number) => t("site.rules.page.cards.blueTemp", { n }),
		},
		reinforcements: {
			...page.reinforcements,
			limited: (n: number) => t("site.rules.page.reinforcements.limited", { n }),
		},
	};
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const { slug, locale } = await params;
	const t = await getTranslations({ locale, namespace: "org" });
	const appLocale = isAppLocale(locale) ? locale : "es";
	const org = await getPublicOrganization(slug);
	if (!org) return { title: t("notFound") };

	const title = `${t("site.rules.page.title")} — ${titleCase(org.name)}`;
	// Canónica = subdominio, no /org/{slug}/reglamento (docs/SUBDOMINIOS-MULTITENANT.md §5).
	return {
		title: `${title} — TalachaStats`,
		alternates: buildOrgLocaleAlternates(appLocale, slug, "/reglamento"),
	};
}

export default async function OrgReglamentoPage({ params }: Props) {
	const { slug, locale } = await params;
	setRequestLocale(locale);
	const t = await getTranslations("org");
	const org = await getPublicOrganization(slug);
	if (!org) notFound();

	const view = await getRulesPageView(org.id);

	return (
		<div className="px-5 sm:px-7 py-7 pb-16">
			<div className="max-w-2xl mx-auto">
				<RulesPage
					view={view}
					labels={buildRulesPageLabels(t)}
					share={<ShareButton title={t("site.rules.page.title")} variant="icon" />}
				/>
			</div>
		</div>
	);
}
