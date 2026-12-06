import type { ReactNode } from "react";
import { MapPin } from "lucide-react";
import { Stack, Inline } from "@/shared/ui/layout";
import { Typography, Chip, Avatar } from "@/shared/ui";
import type { OrgHeroView } from "../../types";

export type OrgHeroLabels = {
	verified: string;
	seasonGoals: string;
	activeLeagues: string;
	teams: string;
	players: string;
	venues: string;
	emptyTitle: string;
	emptyBody: string;
};

function HeroStatTile({ value, label, big }: { value: number; label: string; big?: boolean }) {
	return (
		<Stack gap="none" className="bg-surface/60 border border-line rounded-xl px-4 py-3">
			<Typography variant="stat" size={big ? "lg" : "sm"} tone="brand">
				{value.toLocaleString("es-MX")}
			</Typography>
			<Typography variant="caption" tone="ink-2">
				{label}
			</Typography>
		</Stack>
	);
}

function HeroStats({ view, labels }: { view: OrgHeroView; labels: OrgHeroLabels }) {
	if (view.isEmpty) {
		return (
			<div className="bg-surface/60 border border-dashed border-line rounded-xl px-5 py-6 text-center">
				<Typography variant="h4">{labels.emptyTitle}</Typography>
				<Typography variant="bodySm" tone="ink-2" className="mt-1">
					{labels.emptyBody}
				</Typography>
			</div>
		);
	}

	return (
		<Stack gap="sm">
			<HeroStatTile value={view.counts.seasonGoals} label={labels.seasonGoals} big />
			<div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
				<HeroStatTile value={view.counts.activeLeagues} label={labels.activeLeagues} />
				<HeroStatTile value={view.counts.teams} label={labels.teams} />
				<HeroStatTile value={view.counts.players} label={labels.players} />
				<HeroStatTile value={view.counts.venues} label={labels.venues} />
			</div>
		</Stack>
	);
}

/** Zona 1 del home (§8.1). `search` lo arma `page.tsx` (feature distinta —
 * composición en la capa app, §1 del plan). */
export function OrgHero({
	view,
	labels,
	search,
}: {
	view: OrgHeroView;
	labels: OrgHeroLabels;
	search: ReactNode;
}) {
	return (
		// Sin overflow-hidden: el fondo (`.org-hero-bg`) ya clipea al
		// border-radius por default (background-clip: border-box), y el
		// buscador (`search`) abre un dropdown absoluto que overflow-hidden
		// recortaría — bug visto en QA manual (docs/ORG-SITE-IMPLEMENTATION-
		// PLAN.md §12, punto 7).
		<div className="org-hero-bg relative rounded-2xl border border-line px-5 py-8 sm:px-10 sm:py-12">
			<div className="relative grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-center">
				<Stack gap="md">
					<Inline gap="sm" align="center">
						<Avatar
							initials={view.initial}
							size="2xl"
							shape="rounded"
							src={view.logoUrl}
							name={view.name}
						/>
						<Stack gap="xs">
							<Inline gap="xs" align="center">
								<MapPin size={12} strokeWidth={2.5} className="text-ink-3" />
								<Typography variant="eyebrow" tone="ink-2">
									{view.city}
								</Typography>
							</Inline>
							{view.isVerified && <Chip tone="brand">{labels.verified}</Chip>}
						</Stack>
					</Inline>
					<Typography variant="siteTitle" size="hero" as="h1">
						{view.name}
					</Typography>
					{search}
				</Stack>
				<HeroStats view={view} labels={labels} />
			</div>
		</div>
	);
}
