/**
 * features/org-site/ui/OrgHomeV2.tsx
 *
 * Orquestador del home nuevo del sitio público de la organización
 * (docs/ORG-SITE-IMPLEMENTATION-PLAN.md). Fase 0: placeholder detrás del
 * flag de rollout (`?v=2`) para poder cablear y probar el flag de punta a
 * punta antes de construir las secciones reales (Fase 4).
 *
 * Server Component — sin fetch propio: cuando llegue la Fase 3/4, recibirá
 * `view: OrgHomeView` ya resuelto por `getOrgHomeView` (Server Component que
 * lo invoca en `page.tsx`) y renderizará una `SiteSection` por bloque.
 */

import { Stack } from "@/shared/ui/layout";
import { Typography } from "@/shared/ui";

type OrgHomeV2Props = {
	orgName: string;
};

export default function OrgHomeV2({ orgName }: OrgHomeV2Props) {
	return (
		<Stack gap="md" className="py-16 px-5">
			<Typography variant="h2">{orgName}</Typography>
			<Typography variant="body" tone="ink-2">
				Sitio nuevo en construcción (fase 0 del rediseño) — ver
				docs/ORG-SITE-IMPLEMENTATION-PLAN.md.
			</Typography>
		</Stack>
	);
}
