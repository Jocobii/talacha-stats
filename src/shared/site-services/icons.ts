/**
 * shared/site-services/icons.ts
 *
 * Catálogo CERRADO de íconos para los servicios de la org. La DB guarda solo el id;
 * el catálogo vive en código (igual que fuentes y presets de tema). Lo usan el admin
 * (selector) y el sitio público (render), por eso está en shared y sin JSX.
 */

export const SERVICE_ICON_IDS = [
	"star",
	"graduation",
	"trophy",
	"users",
	"flag",
	"shirt",
	"store",
	"coffee",
	"idcard",
	"dumbbell",
	"calendar",
] as const;

export type ServiceIconId = (typeof SERVICE_ICON_IDS)[number];

export const SERVICE_ICON_LABELS: Record<ServiceIconId, string> = {
	star: "General",
	graduation: "Escuelita / clínica",
	trophy: "Torneo",
	users: "Equipos / grupos",
	flag: "Arbitraje",
	shirt: "Uniformes",
	store: "Tienda",
	coffee: "Cafetería",
	idcard: "Credencial",
	dumbbell: "Entrenamiento",
	calendar: "Eventos",
};

export const DEFAULT_SERVICE_ICON: ServiceIconId = "star";

export function isServiceIconId(value: string): value is ServiceIconId {
	return (SERVICE_ICON_IDS as readonly string[]).includes(value);
}

/** Valor guardado (texto libre en DB) → id válido; cualquier cosa rara cae al ícono por defecto. */
export function toServiceIconId(value: string): ServiceIconId {
	return isServiceIconId(value) ? value : DEFAULT_SERVICE_ICON;
}
