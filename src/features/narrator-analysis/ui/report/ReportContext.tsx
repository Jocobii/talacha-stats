import { useTranslations } from "next-intl";
import type { ReportHeaderView } from "../../types";

export function ReportContext({ header }: { header: ReportHeaderView }) {
	const t = useTranslations("analysis.league.report");
	return (
		<p className="text-center text-[11px] uppercase tracking-[0.1em] text-ink-3">
			{t("context", {
				league: header.league,
				season: header.season,
				matchday: header.matchday ?? "none",
			})}
		</p>
	);
}
