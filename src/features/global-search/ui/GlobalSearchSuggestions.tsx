/**
 * features/global-search/ui/GlobalSearchSuggestions.tsx
 *
 * Atajos bajo el campo vacío del buscador: cada chip llena la búsqueda con ese término. Enseñan
 * qué se puede buscar sin explicarlo. Los términos los decide quien monta el buscador.
 */

export function GlobalSearchSuggestions({
	label,
	suggestions,
	onPick,
}: {
	label: string;
	suggestions: string[];
	onPick: (term: string) => void;
}) {
	return (
		<div className="mt-3 flex flex-wrap items-center gap-2">
			<span className="text-xs text-ink-2">{label}</span>
			{suggestions.map((term) => (
				<button
					key={term}
					type="button"
					onClick={() => onPick(term)}
					className="inline-flex min-h-9 items-center rounded-full border border-line bg-surface/70 px-3 text-[13px] font-semibold text-ink transition-colors hover:border-brand/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
				>
					{term}
				</button>
			))}
		</div>
	);
}
