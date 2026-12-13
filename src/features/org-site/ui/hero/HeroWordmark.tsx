import { Typography } from "@/shared/ui";
import type { SiteTitleSize } from "@/shared/ui";
import type { HeroNameView } from "../../types";

const TIER_SIZE: Record<HeroNameView["tier"], SiteTitleSize> = {
	lg: "wordmark",
	md: "wordmarkMd",
	sm: "wordmarkSm",
};

/** `<h1>` del sitio: el nombre en dos tonos («Novo**Fut**»). El texto sigue siendo el nombre
 * completo para lectores de pantalla y buscadores; el color solo cambia el `<span>`. */
export function HeroWordmark({ name }: { name: HeroNameView }) {
	return (
		<Typography
			variant="siteTitle"
			size={TIER_SIZE[name.tier]}
			as="h1"
			className="break-words leading-[0.88]"
		>
			{name.lead}
			{name.accent && <span className="text-brand">{name.accent}</span>}
		</Typography>
	);
}
