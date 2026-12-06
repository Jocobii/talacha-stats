/**
 * features/org-site/lib/get-player-initials.ts
 *
 * Iniciales de jugador (primera letra de nombre + primera de apellido) para
 * el `Avatar` del Muro de la Fama. Duplicado intencional de
 * `features/admin-registration/lib/registration-utils.ts#getPlayerInitials`
 * — FSD prohíbe el import feature→feature (§3.1 AGENTS.md).
 */
export function getPlayerInitials(fullName: string): string {
	const parts = fullName.trim().split(/\s+/);
	const first = parts[0]?.[0] ?? "";
	const second = parts[1]?.[0] ?? "";
	return (first + second).toUpperCase() || "JG";
}
