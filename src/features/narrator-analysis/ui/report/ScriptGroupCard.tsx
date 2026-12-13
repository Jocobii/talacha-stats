import { useTranslations } from "next-intl";
import { Card } from "@/shared/ui/Card";
import { cn } from "@/shared/lib/cn";
import { messageId } from "../../lib/checklist";
import type { MessageView, ScriptGroupView, Side } from "../../types";
import { CheckableItem } from "./CheckableItem";
import { CollapsibleCard } from "./CollapsibleCard";
import { RichMessage } from "./RichMessage";

/** Mismos colores que el encabezado del reporte: A azul, B rosa. */
const SIDE_TONE: Record<Side, string> = { a: "text-blue", b: "text-rose" };

function Items({ items }: { items: MessageView[] }) {
	return items.map((item, i) => (
		<CheckableItem
			key={messageId(item)}
			id={messageId(item)}
			className={cn(i > 0 && "border-t border-line pt-3")}
		>
			<p className="text-[19px] leading-snug text-ink-2">
				<RichMessage message={item} />
			</p>
		</CheckableItem>
	));
}

export function ScriptGroupCard({ group }: { group: ScriptGroupView }) {
	const t = useTranslations("analysis.league.script");
	if (group.id === "opening") {
		return (
			<Card className="space-y-3 p-4">
				<h3 className="text-xs font-bold uppercase tracking-[0.1em] text-brand-ink">
					{t("groups.opening")}
				</h3>
				<Items items={group.items} />
			</Card>
		);
	}
	// Solo el equipo A arranca abierto; el B se despliega con un toque, sin hacer scroll.
	return (
		<CollapsibleCard
			title={group.team}
			tone={SIDE_TONE[group.side]}
			itemIds={group.items.map(messageId)}
			defaultOpen={group.side === "a"}
		>
			<Items items={group.items} />
		</CollapsibleCard>
	);
}
