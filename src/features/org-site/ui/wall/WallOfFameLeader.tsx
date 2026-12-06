import { Crown } from "lucide-react";
import { Stack, Inline } from "@/shared/ui/layout";
import { Typography, Avatar, TeamShield } from "@/shared/ui";
import { Link } from "@/shared/i18n/navigation";
import { getPlayerInitials } from "../../lib/get-player-initials";
import type { ScorerView } from "../../types";

/** Tarjeta #1 del Muro de la Fama (§8.4) — grande, destacada en `accent`. */
export function WallOfFameLeader({
	scorer,
	goalsLabel,
}: {
	scorer: ScorerView;
	goalsLabel: string;
}) {
	const content = (
		<div className="h-full bg-surface border border-skin-accent/55 rounded-2xl p-5 flex flex-col items-center text-center gap-3 story-bg-lider">
			<Crown size={20} strokeWidth={2} className="text-skin-accent" />
			<Avatar
				initials={getPlayerInitials(scorer.fullName)}
				size="2xl"
				shape="circle"
				src={scorer.avatarUrl}
				name={scorer.fullName}
			/>
			<Typography variant="h3" truncate className="max-w-full">
				{scorer.fullName}
			</Typography>
			{scorer.team && (
				<Inline gap="xs" align="center">
					<TeamShield
						teamId={scorer.team.id}
						name={scorer.team.name}
						color={scorer.team.color}
						size="xs"
					/>
					<Typography variant="caption" tone="ink-2" truncate>
						{scorer.team.name}
					</Typography>
				</Inline>
			)}
			<Stack gap="none" align="center">
				<Typography variant="stat" size="2xl" tone="brand">
					{scorer.goals}
				</Typography>
				<Typography variant="caption" tone="ink-2">
					{goalsLabel}
				</Typography>
			</Stack>
		</div>
	);

	return scorer.href ? (
		<Link href={scorer.href} className="contents">
			{content}
		</Link>
	) : (
		content
	);
}
