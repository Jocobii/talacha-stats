/**
 * features/org-site/ui/hero/HeroPitchLines.tsx
 *
 * Líneas de cancha decorativas detrás del hero (mockup "Home": opacidad .09
 * móvil / .07 escritorio). Dos SVG porque el encuadre cambia: móvil recorta
 * a la mitad de cancha, escritorio muestra la cancha completa.
 */
export function HeroPitchLines() {
	return (
		<>
			<svg
				aria-hidden="true"
				viewBox="0 0 390 560"
				className="absolute inset-0 h-full w-full opacity-[0.09] sm:hidden"
				fill="none"
				stroke="#fff"
				strokeWidth="2"
			>
				<rect x="-40" y="40" width="470" height="620" rx="4" />
				<path d="M-40 330h470" />
				<circle cx="195" cy="330" r="86" />
				<circle cx="195" cy="330" r="4" fill="#fff" />
				<rect x="95" y="40" width="200" height="110" />
				<rect x="145" y="40" width="100" height="44" />
			</svg>
			<svg
				aria-hidden="true"
				viewBox="0 0 1440 560"
				preserveAspectRatio="xMidYMid slice"
				className="absolute inset-0 hidden h-full w-full opacity-[0.07] sm:block"
				fill="none"
				stroke="#fff"
				strokeWidth="2"
			>
				<rect x="60" y="40" width="1320" height="480" rx="4" />
				<path d="M720 40v480" />
				<circle cx="720" cy="280" r="110" />
				<circle cx="720" cy="280" r="5" fill="#fff" />
				<rect x="60" y="150" width="170" height="260" />
				<rect x="1210" y="150" width="170" height="260" />
				<rect x="60" y="215" width="64" height="130" />
				<rect x="1316" y="215" width="64" height="130" />
			</svg>
		</>
	);
}
