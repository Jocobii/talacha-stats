import { Stack, Typography } from "@/shared/ui";

type SupportChecklistProps = {
	items: readonly string[];
};

/** "Qué incluir" al escribir a soporte — slot puro, sin estado. */
export function SupportChecklist({ items }: SupportChecklistProps) {
	return (
		<Stack gap="sm">
			<Typography variant="caption" weight="semibold" tone="ink-3" as="p">
				Qué incluir
			</Typography>
			<ul className="list-disc pl-5 space-y-1">
				{items.map((item) => (
					<li key={item} className="text-sm text-ink-2">
						{item}
					</li>
				))}
			</ul>
		</Stack>
	);
}
