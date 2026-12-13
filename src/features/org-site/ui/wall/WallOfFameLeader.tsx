import { Crown } from "lucide-react";
import { Typography, Avatar, TeamShield, Chip } from "@/shared/ui";
import { Link } from "@/shared/i18n/navigation";
import { getPlayerInitials } from "../../lib/get-player-initials";
import type { ScorerView } from "../../types";

/** Tarjeta #1 del Muro de la Fama (§8.4), versión compacta: corona + "#1" + chip arriba,
 * avatar + nombre al centro y la cifra de goles al pie. Una sola fila de alto en escritorio. */
export function WallOfFameLeader({
	scorer,
	goalsLabel,
	kingLabel,
}: {
	scorer: ScorerView;
	goalsLabel: string;
	kingLabel: string;
}) {
	const teamLine = [scorer.team?.name, scorer.leagueName].filter(Boolean).join(" · ");
	const content = (
		<div className="story-bg-lider flex h-full flex-col gap-3 rounded-2xl border border-skin-accent/55 bg-surface p-4 shadow-[0_0_40px_-20px_var(--color-skin-accent)] sm:p-5">
			<div className="flex items-center justify-between gap-3">
				<div className="flex items-center gap-2 text-skin-accent">
					<Crown size={20} strokeWidth={2} fill="currentColor" />
					<span className="font-display text-[26px] font-extrabold leading-none">#1</span>
				</div>
				<Chip tone="amber">{kingLabel}</Chip>
			</div>
			<div className="flex items-center gap-3">
				<Avatar
					initials={getPlayerInitials(scorer.fullName)}
					size="xl"
					shape="circle"
					src={scorer.avatarUrl}
					name={scorer.fullName}
					color={scorer.team?.color ?? null}
				/>
				<div className="flex min-w-0 flex-col gap-1">
					<h3 className="font-display text-[22px] font-extrabold uppercase leading-[0.95] tracking-[0.01em] text-ink sm:text-[26px]">
						{scorer.fullName}
					</h3>
					{scorer.team && (
						<div className="flex items-center gap-2">
							<TeamShield
								teamId={scorer.team.id}
								name={scorer.team.name}
								color={scorer.team.color}
								size="xs"
							/>
							<Typography variant="caption" tone="ink-2" truncate>
								{teamLine}
							</Typography>
						</div>
					)}
				</div>
			</div>
			<div className="mt-auto flex items-baseline gap-2.5 border-t border-line pt-3">
				<Typography variant="stat" size="lg" tone="primary">
					{scorer.goals}
				</Typography>
				<Typography variant="bodySm" tone="ink-2">
					{goalsLabel}
				</Typography>
			</div>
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
