import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import type { MessageView } from "../../types";

/** Traduce un `MessageView` (llave + valores) y resalta con <b> lo que el texto marca. */
export function RichMessage({ message }: { message: MessageView }): ReactNode {
	const t = useTranslations("analysis.league");
	return t.rich(message.key as Parameters<typeof t.rich>[0], {
		...message.values,
		b: (chunks) => <b className="font-bold text-ink">{chunks}</b>,
	});
}
