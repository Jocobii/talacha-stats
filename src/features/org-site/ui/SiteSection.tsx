import type { ReactNode } from "react";
import { Stack, Inline } from "@/shared/ui/layout";
import { Typography } from "@/shared/ui";

/**
 * features/org-site/ui/SiteSection.tsx
 *
 * Envoltorio uniforme de cada sección del home (§8 del plan): eyebrow
 * opcional, título `siteTitle`, acción a la derecha (desktop) / debajo
 * (mobile), y el contenido de la sección. Server-safe — sin lógica.
 */
export function SiteSection({
	id,
	eyebrow,
	title,
	action,
	children,
}: {
	id?: string;
	eyebrow?: string;
	title: string;
	action?: ReactNode;
	children: ReactNode;
}) {
	return (
		<Stack gap="none" as="section" id={id} className="scroll-mt-6 gap-4 sm:gap-5">
			<Inline justify="between" align="end" gap="sm" wrap>
				<Stack gap="xs">
					{eyebrow && (
						<Typography variant="eyebrow" tone="ink-2">
							{eyebrow}
						</Typography>
					)}
					<Typography variant="siteTitle" size="lg">
						{title}
					</Typography>
				</Stack>
				{action}
			</Inline>
			{children}
		</Stack>
	);
}
