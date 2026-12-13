import { useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import { cn } from "@/shared/lib/cn";
import { buildReportHref } from "../../lib/build-report-href";
import type { ReportParams, ReportTab } from "../../types";

type Props = { basePath: string; teamA: string; teamB: string; params: ReportParams };

const TABS: ReportTab[] = ["narrador", "tecnico"];

export function ReportTabs({ basePath, teamA, teamB, params }: Props) {
	const t = useTranslations("analysis.league.report");
	return (
		<nav aria-label={t("tabsAria")} className="grid grid-cols-2">
			{TABS.map((tab) => (
				<Link
					key={tab}
					scroll={false}
					href={buildReportHref(basePath, teamA, teamB, { vista: tab, yo: params.me })}
					aria-current={params.tab === tab ? "page" : undefined}
					className={cn(
						"flex h-11 items-center justify-center border-b-[3px] text-[15px]",
						params.tab === tab
							? "border-brand font-bold text-brand-ink"
							: "border-transparent font-semibold text-ink-3 hover:text-ink",
					)}
				>
					{t(`tabs.${tab}`)}
				</Link>
			))}
		</nav>
	);
}
