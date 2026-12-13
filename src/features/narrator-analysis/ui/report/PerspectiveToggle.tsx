import { useTranslations } from "next-intl";
import { Link } from "@/shared/i18n/navigation";
import { cn } from "@/shared/lib/cn";
import { buildReportHref } from "../../lib/build-report-href";
import type { Side } from "../../types";

type Props = {
	basePath: string;
	teamA: string;
	teamB: string;
	names: { a: string; b: string };
	me: Side;
};

const SIDES: Side[] = ["a", "b"];

/** "Soy X / Soy Y": cambia la perspectiva con enlaces (`?yo=`), compartibles. */
export function PerspectiveToggle({ basePath, teamA, teamB, names, me }: Props) {
	const t = useTranslations("analysis.league.technical");
	return (
		<nav
			aria-label={t("perspectiveAria")}
			className="grid grid-cols-2 gap-1 rounded-xl border border-line bg-surface p-1"
		>
			{SIDES.map((side) => (
				<Link
					key={side}
					scroll={false}
					href={buildReportHref(basePath, teamA, teamB, { vista: "tecnico", yo: side })}
					aria-current={me === side ? "true" : undefined}
					className={cn(
						"flex min-h-11 items-center justify-center rounded-lg px-3 text-sm font-semibold",
						me === side ? "bg-brand text-pitch" : "text-ink-2 hover:bg-surface-2",
					)}
				>
					<span className="truncate">{t("iAm", { team: names[side] })}</span>
				</Link>
			))}
		</nav>
	);
}
