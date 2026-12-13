import { Typography, Avatar } from "@/shared/ui";
import { Link } from "@/shared/i18n/navigation";
import { getPlayerInitials } from "../../lib/get-player-initials";
import type { ScorerView } from "../../types";

/** Fila compacta #2–#3 del Muro de la Fama (§8.4): "#N" + avatar + jugador/equipo a la
 * izquierda y los goles a la derecha, en una sola línea (~64px). */
export function WallOfFameCard({ scorer }: { scorer: ScorerView }) {
	const content = (
		<div className="flex h-full items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3">
			<Typography
				variant="stat"
				size="rank"
				className={scorer.position <= 3 ? "text-amber-400" : "text-ink-3"}
			>
				#{scorer.position}
			</Typography>
			<Avatar
				initials={getPlayerInitials(scorer.fullName)}
				size="md"
				shape="circle"
				src={scorer.avatarUrl}
				name={scorer.fullName}
				color={scorer.team?.color ?? null}
			/>
			<div className="flex min-w-0 flex-1 flex-col">
				<Typography variant="bodySm" weight="semibold" className="leading-tight" truncate>
					{scorer.fullName}
				</Typography>
				{scorer.team && (
					<Typography variant="caption" tone="ink-2" truncate>
						{scorer.team.name}
					</Typography>
				)}
			</div>
			<Typography variant="stat" size="sm" tone="primary" className="shrink-0">
				{scorer.goals}
			</Typography>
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
