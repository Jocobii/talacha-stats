import { permanentRedirect } from "@/shared/i18n/navigation";

/**
 * `/analysis` (global, por liga elegida en un select) se retiró: el análisis
 * pre-partido ahora vive en el sitio público de cada liga
 * (`/{liga}/analisis`, docs/ANALISIS-PREPARTIDO-V2.md). Se conserva solo para no
 * romper enlaces viejos; lleva al directorio de organizaciones.
 */
export default async function LegacyAnalysisPage({
	params,
}: {
	params: Promise<{ locale: string }>;
}): Promise<never> {
	const { locale } = await params;
	return permanentRedirect({ href: "/organizaciones", locale });
}
