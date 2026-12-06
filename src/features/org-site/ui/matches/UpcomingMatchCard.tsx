import { Stack, Inline } from "@/shared/ui/layout";
import { Typography, TeamShield } from "@/shared/ui";
import { Link } from "@/shared/i18n/navigation";
import type { UpcomingMatchView } from "../../types";

function TeamRow({ team }: { team: UpcomingMatchView["home"] }) {
	return (
		<Inline gap="sm" align="center">
			<TeamShield teamId={team.id} name={team.name} color={team.color} size="md" />
			<Typography variant="bodySm" weight="semibold" truncate>
				{team.name}
			</Typography>
		</Inline>
	);
}

/** Tarjeta de partido "hoy"/"próximo" (§8.2). Sin `venueName` en el
 * ViewModel por ahora (no incluido en el contrato de §7.2) — footer
 * simplificado a fecha/hora. */
export function UpcomingMatchCard({ match }: { match: UpcomingMatchView }) {
	const card = (
		<div className="shrink-0 w-[280px] sm:w-auto bg-surface border border-line rounded-xl p-4 snap-start">
			<Typography variant="eyebrow" tone="ink-2" truncate className="mb-3">
				{match.leagueLabel}
			</Typography>
			<Stack gap="sm">
				<TeamRow team={match.home} />
				<TeamRow team={match.away} />
			</Stack>
			<div className="mt-3 pt-3 border-t border-line">
				{match.timeLabel ? (
					<>
						<Typography variant="stat" size="sm" tone="brand">
							{match.timeLabel}
						</Typography>
						<Typography variant="caption" tone="ink-3">
							{match.dateLabel}
						</Typography>
					</>
				) : (
					<Typography variant="stat" size="sm" tone="brand">
						{match.dateLabel}
					</Typography>
				)}
			</div>
		</div>
	);

	return match.leagueHref ? (
		<Link href={match.leagueHref} className="contents">
			{card}
		</Link>
	) : (
		card
	);
}
