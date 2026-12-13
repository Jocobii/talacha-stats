import { cn } from "@/shared/lib/cn";
import { titleCase } from "@/shared/lib/normalize";
import { Inline } from "@/shared/ui/layout";
import { Typography } from "@/shared/ui/Typography";
import { getTeamInitials } from "../../lib/get-team-initials";
import type { TeamOption } from "../../types";

type Slot = "a" | "b" | null;

type Props = {
	team: TeamOption;
	slot: Slot;
	slotLabel: string;
	ptsSuffix: string;
	onPick: (teamId: string) => void;
};

const SLOT_BADGE: Record<"a" | "b", string> = {
	a: "bg-blue text-white",
	b: "bg-rose text-white",
};
const SLOT_LETTER: Record<"a" | "b", string> = { a: "A", b: "B" };

export function TeamPickRow({ team, slot, slotLabel, ptsSuffix, onPick }: Props) {
	const name = titleCase(team.name);
	return (
		<button
			type="button"
			aria-pressed={slot !== null}
			onClick={() => onPick(team.id)}
			className={cn(
				"w-full min-h-14 rounded-xl border px-3 text-left transition",
				"focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50",
				slot ? "border-brand/60 bg-brand/10" : "border-line bg-surface hover:bg-surface-2",
			)}
		>
			<Inline gap="sm" align="center" justify="between">
				<Inline gap="sm" align="center" className="min-w-0">
					<Typography variant="caption" tone="ink-3" className="w-5 shrink-0 text-center">
						{team.position}
					</Typography>
					<span
						aria-hidden
						className="grid size-9 shrink-0 place-items-center rounded-lg bg-surface-2 text-xs font-bold text-ink-2"
					>
						{getTeamInitials(team.name)}
					</span>
					<Typography variant="body" className="truncate font-medium">
						{name}
					</Typography>
				</Inline>
				<Inline gap="sm" align="center" className="shrink-0">
					<Typography variant="bodySm" tone="ink-2">
						{team.points} {ptsSuffix}
					</Typography>
					{slot && (
						<span
							aria-label={slotLabel}
							className={cn(
								"grid size-6 place-items-center rounded-full text-xs font-bold",
								SLOT_BADGE[slot],
							)}
						>
							{SLOT_LETTER[slot]}
						</span>
					)}
				</Inline>
			</Inline>
		</button>
	);
}
