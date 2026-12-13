import { useTranslations } from "next-intl";
import { Card } from "@/shared/ui/Card";
import type { KeyView } from "../../types";
import { RichMessage } from "./RichMessage";

export function KeysCard({ keys }: { keys: KeyView[] }) {
	const t = useTranslations("analysis.league.technical");
	return (
		<section aria-labelledby="keys-title" className="space-y-3">
			<h2
				id="keys-title"
				className="font-display text-[22px] font-extrabold uppercase leading-none"
			>
				{t("keysTitle", { n: keys.length })}
			</h2>
			<Card as="ol" className="space-y-3.5 p-4">
				{keys.map((k, i) => (
					<li key={k.id} className="flex gap-3">
						<span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand text-sm font-bold text-pitch">
							{i + 1}
						</span>
						<div className="leading-snug">
							<p className="text-[17px] font-bold">
								<RichMessage message={k.title} />
							</p>
							<p className="text-[15px] text-ink-2">
								<RichMessage message={k.body} />
							</p>
						</div>
					</li>
				))}
			</Card>
		</section>
	);
}
