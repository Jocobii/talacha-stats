import { ArrowLeftRight } from "lucide-react";
import { Link } from "@/shared/i18n/navigation";
import { cn } from "@/shared/lib/cn";
import { titleCase } from "@/shared/lib/normalize";
import { Inline, Stack } from "@/shared/ui/layout";
import { Typography } from "@/shared/ui/Typography";
import type { SelectorLabels } from "./types";

type Props = {
	nameA: string;
	nameB: string;
	href: string | null;
	hint: string;
	labels: SelectorLabels;
	onSwap: () => void;
};

function Slot({
	tag,
	name,
	empty,
	tone,
}: {
	tag: string;
	name: string;
	empty: string;
	tone: string;
}) {
	return (
		<Stack gap="none" className="min-w-0 flex-1">
			<Typography variant="eyebrow" tone="ink-3" className={tone}>
				{tag}
			</Typography>
			<Typography variant="bodySm" tone={name ? "ink" : "ink-3"} className="truncate font-medium">
				{name ? titleCase(name) : empty}
			</Typography>
		</Stack>
	);
}

const CTA_BASE =
	"grid h-11 place-items-center rounded-xl px-4 text-sm font-semibold whitespace-nowrap";

export function SelectionBar({ nameA, nameB, href, hint, labels, onSwap }: Props) {
	return (
		<div className="sticky bottom-0 z-40 -mx-4 border-t border-line bg-pitch/95 px-4 py-3 backdrop-blur">
			<Stack gap="xs">
				<Inline gap="sm" align="center">
					<Slot tag={labels.teamA} name={nameA} empty={labels.emptySlot} tone="text-blue" />
					<button
						type="button"
						aria-label={labels.swap}
						onClick={onSwap}
						className="grid size-9 shrink-0 place-items-center rounded-full border border-line text-ink-2 hover:bg-surface-2"
					>
						<ArrowLeftRight size={16} aria-hidden />
					</button>
					<Slot tag={labels.teamB} name={nameB} empty={labels.emptySlot} tone="text-rose" />
					{href ? (
						<Link href={href} className={cn(CTA_BASE, "bg-brand text-pitch")}>
							{labels.submit}
						</Link>
					) : (
						<span aria-disabled className={cn(CTA_BASE, "bg-surface-2 text-ink-3")}>
							{labels.submit}
						</span>
					)}
				</Inline>
				<Typography variant="caption" tone="ink-3" role="status">
					{hint}
				</Typography>
			</Stack>
		</div>
	);
}
