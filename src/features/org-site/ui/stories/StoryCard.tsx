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

/** Tarjeta de historia tipo "reel" (§8.3): aspecto vertical, headline +
 * cifra protagonista + contexto. `orgDomain` se pinta como marca de agua
 * discreta (docs/viral-content-watermark.md). */
export function StoryCard({ story, orgDomain }: { story: StoryView; orgDomain: string }) {
	return (
		<div
			className={cn(
				"shrink-0 w-[220px] sm:w-auto aspect-[9/16] max-h-[520px] rounded-[20px] border border-line p-[22px] flex flex-col justify-between snap-start",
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
			<div>
				<Typography variant="siteTitle" size="md" clamp={2}>
					{story.headline}
				</Typography>
				{/* size="lg" — "2xl" (84/140px) se salía del borde de la tarjeta
				    (aspect-[9/16] max-h-[520px]) cuando `story.stat` envuelve a
				    más de una línea ("9 pts"), visto en QA manual (§12 punto 7
				    del plan). */}
				<Typography variant="stat" size="lg" tone={STAT_TONE[story.kind]}>
					{story.stat}
				</Typography>
				<Typography variant="bodySm" tone="ink-2">
					{story.context}
				</Typography>
			</div>
			<Typography variant="caption" tone="ink-3" className="text-[11px]">
				{orgDomain}
			</Typography>
		</div>
	);
}
