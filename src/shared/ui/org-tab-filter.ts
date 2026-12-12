import type { FeatureKey } from "@/shared/entitlements";

/**
 * Filtra pestañas por features habilitadas. Una pestaña sin `requiredFeature`
 * siempre se ve; con `requiredFeature`, solo si la org la tiene. Conserva el orden.
 */
export function filterTabsByFeatures<T extends { requiredFeature?: FeatureKey }>(
	tabs: readonly T[],
	enabledFeatures: readonly FeatureKey[],
): T[] {
	return tabs.filter(
		(tab) => !tab.requiredFeature || enabledFeatures.includes(tab.requiredFeature),
	);
}
