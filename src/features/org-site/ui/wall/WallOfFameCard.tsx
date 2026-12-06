import { Stack } from "@/shared/ui/layout";
import { Typography, Avatar, TeamShield } from "@/shared/ui";
import { Link } from "@/shared/i18n/navigation";
import { getPlayerInitials } from "../../lib/get-player-initials";
import type { ScorerView } from "../../types";

/** Tarjeta #2–#5 del Muro de la Fama (§8.4). */
export function WallOfFameCard({ scorer }: { scorer: ScorerView }) {
	const content = (
		<Stack
			gap="xs"
			align="center"
			className="relative h-full bg-surface border border-line rounded-2xl px-3 py-4"
		>
			<span className="absolute top-2 left-2 font-display font-black text-xs text-amber-400">
				#{scorer.position}
			</span>
			<Avatar
				initials={getPlayerInitials(scorer.fullName)}
				size="lg"
				shape="circle"
				src={scorer.avatarUrl}
				name={scorer.fullName}
				color={scorer.team?.color ?? null}
			/>
			<Typography variant="caption" weight="semibold" truncate className="w-full text-center">
				{scorer.fullName}
			</Typography>
			<Typography variant="h3" as="span" tone="brand">
				{scorer.goals}
			</Typography>
			{scorer.team && (
				<div className="flex items-center gap-1 justify-center w-full">
					<TeamShield
						teamId={scorer.team.id}
						name={scorer.team.name}
						color={scorer.team.color}
						size="xs"
					/>
					<Typography variant="caption" tone="ink-3" truncate>
						{scorer.team.name}
					</Typography>
				</div>
			)}
		</Stack>
	);

	return scorer.href ? (
		<Link href={scorer.href} className="contents">
			{content}
		</Link>
	) : (
		content
	);
}
