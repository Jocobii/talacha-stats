import type { SupportTopicValue } from "../constants";
import { NO_ORGANIZATION_LABEL, buildSupportSubject } from "./support-subject";

export type BuildSupportMailtoParams = {
	supportEmail: string;
	organizationName: string | null;
	organizationId: string | null;
	userEmail: string;
	userId: string;
	role: "owner" | "organizer";
	fromPath: string;
	topic: SupportTopicValue;
	/** Inyectable para pruebas deterministas. Default: `new Date()`. */
	now?: Date;
};

function buildBody(params: BuildSupportMailtoParams): string {
	const {
		organizationName,
		organizationId,
		userEmail,
		userId,
		role,
		fromPath,
		now = new Date(),
	} = params;

	const orgLine = organizationName
		? `${organizationName} (${organizationId})`
		: NO_ORGANIZATION_LABEL;

	return [
		"Hola, necesito ayuda con:",
		"",
		"(escribe aquí tu duda)",
		"",
		"— Datos para soporte (no borrar) —",
		`Organización: ${orgLine}`,
		`Usuario: ${userEmail} (${userId})`,
		`Rol: ${role}`,
		`Pantalla: ${fromPath}`,
		`Fecha: ${now.toISOString()}`,
	].join("\n");
}

/**
 * Función pura: arma el `href` de un `mailto:` prellenado con el contexto del
 * organizador, para que soporte sepa de inmediato quién escribe y desde dónde
 * sin tener que preguntarle. Ver docs/SOPORTE-CONTACTO.md §3.3.
 */
export function buildSupportMailto(params: BuildSupportMailtoParams): string {
	const subject = buildSupportSubject(params.organizationName, params.topic);
	const body = buildBody(params);

	// No usar URLSearchParams: codifica espacios como "+" (form-urlencoded),
	// pero un mailto: espera "%20" — algunos clientes de correo no decodifican
	// el "+" como espacio y el asunto/cuerpo sale con "+" literales.
	const query = [`subject=${encodeURIComponent(subject)}`, `body=${encodeURIComponent(body)}`].join(
		"&",
	);
	return `mailto:${params.supportEmail}?${query}`;
}
