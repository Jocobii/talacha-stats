import { ChevronRight } from "lucide-react";
import { Typography } from "@/shared/ui";
import { cn } from "@/shared/lib/cn";
import type { HeroLiveView } from "../../types";
import type { OrgHeroLabels } from "./hero-labels";
import { liveText } from "./hero-text";

const PILL =
	"inline-flex min-h-11 w-fit max-w-full items-center gap-2.5 rounded-full border border-line bg-surface/70 px-4";

/** «● Hoy · 8 partidos desde las 19:40 ›». Enlaza a `#partidos` salvo en reposo
 * ("Temporada por arrancar"), que no tiene a dónde llevar. El punto pulsa solo con partidos hoy
 * y respeta `prefers-reduced-motion` (ver `.org-live-dot` en globals.css). */
export function HeroLivePill({ live, labels }: { live: HeroLiveView; labels: OrgHeroLabels }) {
	const dot = (
		<span
			aria-hidden="true"
			className={cn(
				"size-2 shrink-0 rounded-full bg-brand",
				live.kind === "today" && "org-live-dot",
			)}
		/>
	);
	const text = (
		<Typography variant="bodySm" weight="semibold" as="span" truncate>
			{liveText(live, labels.live)}
		</Typography>
	);

	if (live.kind === "idle") {
		return (
			<div className={PILL}>
				{dot}
				{text}
			</div>
		);
	}
	return (
		<a
			href="#partidos"
			className={cn(
				PILL,
				"transition-colors hover:border-brand/50 focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none",
			)}
		>
			{dot}
			{text}
			<ChevronRight
				size={16}
				strokeWidth={2.2}
				aria-hidden="true"
				className="shrink-0 text-ink-2"
			/>
		</a>
	);
}
