import { useTranslations } from "next-intl";
import type { StakeOutcome } from "../../types";

/** Qué le pasa a la posición en un escenario; `null` (sin dato) se muestra "—". */
export function StakeOutcomeText({ outcome }: { outcome: StakeOutcome }) {
	const t = useTranslations("analysis.league.stakes");
	if (!outcome) return <span className="text-ink-3">—</span>;
	if (outcome.kind === "stay") return <span className="text-ink-2">{t("stay")}</span>;
	if (outcome.kind === "at") return <span>{t("at", { pos: outcome.position })}</span>;
	const up = outcome.kind === "up";
	return (
		<span className={up ? "text-brand-ink" : "text-rose"}>
			{t(up ? "up" : "down", { pos: outcome.position })}
		</span>
	);
}
