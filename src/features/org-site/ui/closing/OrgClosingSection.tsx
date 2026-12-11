import { Typography } from "@/shared/ui";
import { Link } from "@/shared/i18n/navigation";
import ShareButton from "@/shared/ui/ShareButton";

export type OrgClosingLabels = { tagline: string; seeLeagues: string };

/** Banda de cierre del home (§8.8): ancho completo, como en el mockup. El
 * footer en sí lo da el shell. */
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
		<section className="org-closing-bg mt-10 border-t border-line px-5 py-12 text-center sm:mt-[88px] sm:px-10 sm:py-[72px]">
			<div className="mx-auto flex max-w-[1280px] flex-col items-center gap-3.5">
				<Typography variant="eyebrow" tone="ink-2">
					{city}
				</Typography>
				<Typography variant="siteTitle" size="closing">
					{orgName}
				</Typography>
				<Typography variant="body" className="max-w-xl text-base text-[#b5b5b5]">
					{labels.tagline}
				</Typography>
				<div className="mt-3 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
					<Link
						href="#ligas"
						className="inline-flex h-[52px] items-center justify-center rounded-xl bg-brand px-8 text-base font-bold text-[#0a0a0a]"
					>
						{labels.seeLeagues}
					</Link>
					<ShareButton
						title={orgName}
						variant="full"
						className="h-[52px] justify-center rounded-xl border border-[#353535] bg-surface px-8 text-base text-ink"
					/>
				</div>
			</div>
		</section>
	);
}
