import { useTranslations } from "next-intl";
import { Card } from "@/shared/ui/Card";
import { cn } from "@/shared/lib/cn";
import type { LastDuelView } from "../../types";

type Result = "W" | "D" | "L";
type Props = { form: Result[]; lastDuel: LastDuelView; firstDuel: boolean };

const RESULT_STYLE: Record<Result, string> = {
	W: "bg-green-600",
	D: "bg-neutral-600",
	L: "bg-red-600",
};
const RESULT_LETTER: Record<Result, string> = { W: "G", D: "E", L: "P" };

export function RivalForm({ form, lastDuel, firstDuel }: Props) {
	const t = useTranslations("analysis.league.technical");
	return (
		<section aria-labelledby="form-title" className="space-y-3">
			<h2
				id="form-title"
				className="font-display text-[22px] font-extrabold uppercase leading-none"
			>
				{t("formTitle")}
			</h2>
			<Card className="space-y-3 p-4">
				{form.length > 0 && (
					<>
						<ul className="flex items-center gap-2" aria-label={t("formAria")}>
							{form.map((r, i) => (
								<li
									key={`${r}-${i}`}
									className={cn(
										"grid place-items-center rounded-full font-bold text-white",
										RESULT_STYLE[r],
										i === 0 ? "size-12 outline outline-2 outline-offset-2 outline-ink" : "size-10",
									)}
								>
									{RESULT_LETTER[r]}
								</li>
							))}
						</ul>
						<p className="text-xs text-ink-3">{t("mostRecent")}</p>
					</>
				)}
				{lastDuel ? (
					<div className="flex items-center justify-between border-t border-line pt-3">
						<div>
							<p className="text-xs uppercase tracking-[0.1em] text-ink-3">{t("lastDuel")}</p>
							<p className="text-sm text-ink-2">{t("history", { record: lastDuel.record })}</p>
						</div>
						<p className="font-display text-3xl font-extrabold">
							<span className="text-blue">{lastDuel.mine}</span>
							<span className="text-ink-3"> – </span>
							<span className="text-rose">{lastDuel.rival}</span>
						</p>
					</div>
				) : (
					firstDuel && (
						<p className="border-t border-line pt-3 text-sm text-ink-2">{t("firstDuel")}</p>
					)
				)}
			</Card>
		</section>
	);
}
