import { Chip, Typography } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";
import type { StoryView } from "../../types";

const BG_CLASS: Record<StoryView["kind"], string> = {
	goleo: "story-bg-goleo",
	lider: "story-bg-lider",
};

const STAT_TONE: Record<StoryView["kind"], "brand" | "warn"> = {
	goleo: "brand",
	lider: "warn",
};

/** Tarjeta de historia compacta (§8.3): cifra protagonista + titular + contexto en ~170px de
 * alto (antes 380px "reel"). `orgDomain` va como marca de agua discreta
 * (docs/viral-content-watermark.md). */
export function StoryCard({ story, orgDomain }: { story: StoryView; orgDomain: string }) {
	return (
		<div
			className={cn(
				"flex min-h-[168px] w-[220px] shrink-0 snap-start flex-col gap-2 rounded-2xl border border-line p-4 sm:w-auto",
				BG_CLASS[story.kind],
			)}
		>
			<div className="flex items-center gap-2 flex-wrap">
				<Typography variant="eyebrow" tone="ink-2">
					{story.eyebrow}
				</Typography>
				{story.tag && (
					<Chip tone="brand" size="sm">
						{story.tag}
					</Chip>
				)}
			</div>
			<div className="flex items-baseline gap-3">
				<Typography variant="stat" size="sm" tone={STAT_TONE[story.kind]} className="shrink-0">
					{story.stat}
				</Typography>
				<Typography variant="siteTitle" size="sm">
					{story.headline}
				</Typography>
			</div>
			<Typography variant="caption" tone="ink-2">
				{story.context}
			</Typography>
			<Typography variant="caption" tone="ink-3" className="mt-auto text-[11px]">
				{orgDomain}
			</Typography>
		</div>
	);
}
