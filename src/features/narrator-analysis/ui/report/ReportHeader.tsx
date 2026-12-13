import { ChevronLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import { buildReportHref } from "../../lib/build-report-href";
import type { ReportHeaderView, ReportParams } from "../../types";
import { ReportTabs } from "./ReportTabs";

type Props = {
	header: ReportHeaderView;
	params: ReportParams;
	basePath: string;
	teamA: string;
	teamB: string;
};

/** Barra fija bajo el header de la org: volver al selector, equipos y pestañas. */
export function ReportHeader({ header, params, basePath, teamA, teamB }: Props) {
	const t = useTranslations("analysis.league.report");
	const changeHref = buildReportHref(basePath, teamA, teamB, { editing: true });
	return (
		<div className="sticky top-16 z-30 -mx-4 border-b border-line bg-pitch/95 px-4 pt-2 backdrop-blur md:top-[72px]">
			<div className="flex items-center gap-2">
				<Link
					href={changeHref}
					aria-label={t("change")}
					className="-ml-2.5 grid size-11 shrink-0 place-items-center text-ink-3 hover:text-ink"
				>
					<ChevronLeft size={20} aria-hidden />
				</Link>
				<div className="flex min-w-0 flex-1 items-center justify-center gap-2 font-display text-lg font-extrabold uppercase">
					<span title={header.teamA} className="truncate text-blue">
						{header.teamA}
					</span>
					<span className="shrink-0 text-[15px] text-ink-3">{t("vs")}</span>
					<span title={header.teamB} className="truncate text-rose">
						{header.teamB}
					</span>
				</div>
			</div>
			<ReportTabs basePath={basePath} teamA={teamA} teamB={teamB} params={params} />
		</div>
	);
}
