import { Stack, Inline } from "@/shared/ui/layout";
import { Typography } from "@/shared/ui";
import { Link } from "@/shared/i18n/navigation";
import ShareButton from "@/shared/ui/ShareButton";

export type OrgClosingLabels = { tagline: string; seeLeagues: string };

/** Banda de cierre del home (§8.8). El footer en sí lo da el shell (Fase 5). */
export function OrgClosingSection({
	orgName,
	city,
	labels,
}: {
	orgName: string;
	city: string;
	labels: OrgClosingLabels;
}) {
	return (
		<div className="org-hero-bg rounded-2xl border border-line px-6 py-10 text-center">
			<Stack gap="sm" align="center">
				<Typography variant="eyebrow" tone="ink-2">
					{city}
				</Typography>
				<Typography variant="siteTitle" size="xl">
					{orgName}
				</Typography>
				<Typography variant="bodySm" tone="ink-2" className="max-w-md">
					{labels.tagline}
				</Typography>
				<Inline gap="sm" className="mt-2">
					<Link
						href="#ligas"
						className="text-sm font-semibold rounded-lg px-4 py-2 bg-brand text-pitch"
					>
						{labels.seeLeagues}
					</Link>
					<ShareButton title={orgName} variant="full" />
				</Inline>
			</Stack>
		</div>
	);
}
