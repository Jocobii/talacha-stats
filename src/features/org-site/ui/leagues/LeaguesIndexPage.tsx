import { Typography, TeamShield } from "@/shared/ui";
import { Link } from "@/shared/i18n/navigation";
import { titleCase } from "@/shared/lib/normalize";
import type { FinishedLeagueView, LeaguesIndexView } from "../../types";
import { resolveLeagueStatusTone } from "../../lib/resolve-league-status-tone";
import { LeagueCard, type LeagueCardLabels } from "./LeagueCard";
import type { OrgLeaguesLabels } from "./OrgLeaguesSection";

export type LeaguesIndexLabels = {
	title: string;
	subtitle: string;
	playing: string;
	registration: string;
	past: string;
	firstPlace: string;
	points: string;
	empty: string;
	leagues: OrgLeaguesLabels;
};

const GRID = "grid gap-4 sm:grid-cols-[repeat(auto-fill,minmax(340px,1fr))]";

function Group({
	title,
	count,
	children,
}: {
	title: string;
	count: number;
	children: React.ReactNode;
}) {
	return (
		<section className="flex flex-col gap-4">
			<h2 className="font-display font-black text-lg uppercase tracking-tight text-ink">
				{title} <span className="text-ink-3">· {count}</span>
			</h2>
			{children}
		</section>
	);
}

function PastCard({ league, labels }: { league: FinishedLeagueView; labels: LeaguesIndexLabels }) {
	const body = (
		<div className="flex h-full flex-col gap-3 rounded-[14px] border border-line border-t-[3px] border-t-ink-3 bg-surface p-[18px]">
			<Typography variant="siteTitle" size="md" clamp={2}>
				{league.name}
			</Typography>
			{league.season ? (
				<Typography variant="bodySm" tone="ink-2">
					{league.season}
				</Typography>
			) : null}
			{league.firstPlace ? (
				<div className="mt-auto flex items-center gap-3">
					<TeamShield
						teamId={league.firstPlace.team.id}
						name={league.firstPlace.team.name}
						color={league.firstPlace.team.color}
						size="row"
					/>
					<div className="min-w-0">
						<p className="text-[11px] uppercase tracking-wide text-ink-3">{labels.firstPlace}</p>
						<p className="truncate text-sm font-semibold text-ink">
							{titleCase(league.firstPlace.team.name)}
						</p>
					</div>
					<span className="ml-auto text-xs text-ink-3">
						{league.firstPlace.points} {labels.points}
					</span>
				</div>
			) : null}
		</div>
	);
	return league.href ? (
		<Link href={league.href} className="block h-full">
			{body}
		</Link>
	) : (
		body
	);
}

export function LeaguesIndexPage({
	view,
	labels,
}: {
	view: LeaguesIndexView;
	labels: LeaguesIndexLabels;
}) {
	const cardLabels = (key: Parameters<typeof resolveLeagueStatusTone>[0]): LeagueCardLabels => ({
		matchday: labels.leagues.matchday,
		leader: labels.leagues.leader,
		topScorer: labels.leagues.topScorer,
		teams: labels.leagues.teams,
		actions: labels.leagues.actions,
		statusLabel: labels.leagues.status[key],
		statusTone: resolveLeagueStatusTone(key),
	});
	const isEmpty = !view.playing.length && !view.registration.length && !view.past.length;

	return (
		<div className="mx-auto flex w-full max-w-[1280px] flex-col gap-8 px-5 py-8 pb-16 sm:px-7">
			<header>
				<h1 className="font-display font-black text-3xl uppercase tracking-tight text-ink">
					{labels.title}
				</h1>
				<p className="mt-1 text-sm text-ink-3">{labels.subtitle}</p>
			</header>
			{isEmpty ? <p className="text-sm text-ink-3">{labels.empty}</p> : null}
			{view.playing.length ? (
				<Group title={labels.playing} count={view.playing.length}>
					<div className={GRID}>
						{view.playing.map((l) => (
							<LeagueCard key={l.id} league={l} labels={cardLabels(l.status.key)} />
						))}
					</div>
				</Group>
			) : null}
			{view.registration.length ? (
				<Group title={labels.registration} count={view.registration.length}>
					<div className={GRID}>
						{view.registration.map((l) => (
							<LeagueCard key={l.id} league={l} labels={cardLabels(l.status.key)} />
						))}
					</div>
				</Group>
			) : null}
			{view.past.length ? (
				<Group title={labels.past} count={view.past.length}>
					<div className={GRID}>
						{view.past.map((l) => (
							<PastCard key={l.id} league={l} labels={labels} />
						))}
					</div>
				</Group>
			) : null}
		</div>
	);
}
