/**
 * features/support-contact/constants.ts
 *
 * Config del punto de contacto de soporte para organizadores (panel admin).
 * Ver docs/SOPORTE-CONTACTO.md para el plan completo y el camino de migración.
 */

/**
 * Fallback si `SUPPORT_EMAIL` no está configurada en el entorno.
 * Temporal (dic 2026): correo personal del fundador mientras se confirma el
 * ruteo de entrada de support@talachastats.com en Cloudflare (docs §6).
 */
export const DEFAULT_SUPPORT_EMAIL = "adalbertojocobi@gmail.com";

/** Catálogo cerrado de temas. Un valor fuera de esta lista cae a "general". */
export const SUPPORT_TOPICS = [
	"general",
	"reglamento",
	"cedula",
	"sorteo",
	"registro",
	"cuenta",
] as const;

export type SupportTopicValue = (typeof SUPPORT_TOPICS)[number];

export const SUPPORT_TOPIC_LABELS: Record<SupportTopicValue, string> = {
	general: "Duda general",
	reglamento: "Reglamento de la liga",
	cedula: "Cédula de partido",
	sorteo: "Sorteo y calendario",
	registro: "Registro de jugadores",
	cuenta: "Mi cuenta / organización",
};

/** Texto que ve el organizador en /admin/soporte. */
export const SUPPORT_RESPONSE_TIME = "Respondemos en menos de 24 horas hábiles.";

export const SUPPORT_CHECKLIST = [
	"Qué liga y jornada se vieron afectadas",
	"Qué intentabas hacer cuando pasó",
	"Una captura de pantalla, si puedes",
] as const;

/** Máximo de caracteres aceptado para el parámetro `from` (ruta de origen). */
export const SUPPORT_FROM_MAX_LENGTH = 200;

/** Endpoint del formulario de soporte (docs/SOPORTE-CONTACTO.md §3). */
export const SUPPORT_API_URL = "/api/support";

/** Límites del mensaje del formulario. */
export const SUPPORT_MESSAGE_MIN_LENGTH = 10;
export const SUPPORT_MESSAGE_MAX_LENGTH = 2000;

/**
 * Límite de envíos por usuario. Best-effort en memoria por instancia (ver
 * lib/support-rate-limit.ts): frena spam accidental o un doble clic insistente,
 * no un ataque distribuido — el endpoint ya exige sesión.
 */
export const SUPPORT_RATE_LIMIT = { maxRequests: 5, windowMs: 60 * 60 * 1000 } as const;
