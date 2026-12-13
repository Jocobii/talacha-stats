import { Typography } from "@/shared/ui";
import { splitTagline } from "./hero-text";

/** Frase del hero en dos tonos: primera oración en `ink`, el resto en `ink-2`. */
export function HeroTagline({ text }: { text: string }) {
	const { first, rest } = splitTagline(text);
	return (
		<Typography variant="lead" tone="ink" className="max-w-[34ch] leading-snug">
			{first}
			{rest && <span className="text-ink-2"> {rest}</span>}
		</Typography>
	);
}
