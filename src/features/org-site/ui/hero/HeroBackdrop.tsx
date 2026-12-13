/**
 * features/org-site/ui/hero/HeroBackdrop.tsx
 *
 * Fondo decorativo del hero: líneas de cancha (trazo con `currentColor`, sin hex) sobre el
 * brillo de marca de `.org-hero-bg`. Dos encuadres: móvil recorta a media cancha, escritorio
 * muestra la cancha completa. El recorte vive aquí para que el buscador NO quede dentro de un
 * `overflow-hidden` (su dropdown se cortaría).
 */
export function HeroBackdrop() {
	return (
		<div
			aria-hidden="true"
			className="pointer-events-none absolute inset-0 overflow-hidden text-ink"
		>
			<svg
				viewBox="0 0 390 560"
				className="absolute inset-0 h-full w-full opacity-[0.07] sm:hidden"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
			>
				<rect x="-40" y="40" width="470" height="620" rx="4" />
				<path d="M-40 330h470" />
				<circle cx="195" cy="330" r="86" />
				<circle cx="195" cy="330" r="4" fill="currentColor" />
				<rect x="95" y="40" width="200" height="110" />
				<rect x="145" y="40" width="100" height="44" />
			</svg>
			<svg
				viewBox="0 0 1440 560"
				preserveAspectRatio="xMidYMid slice"
				className="absolute inset-0 hidden h-full w-full opacity-[0.06] sm:block"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
			>
				<rect x="60" y="40" width="1320" height="480" rx="4" />
				<path d="M720 40v480" />
				<circle cx="720" cy="280" r="110" />
				<circle cx="720" cy="280" r="5" fill="currentColor" />
				<rect x="60" y="150" width="170" height="260" />
				<rect x="1210" y="150" width="170" height="260" />
				<rect x="60" y="215" width="64" height="130" />
				<rect x="1316" y="215" width="64" height="130" />
			</svg>
		</div>
	);
}
