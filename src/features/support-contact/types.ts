import type { SupportTopicValue } from "./constants";

/** Contexto crudo con el que se arma el formulario — ya normalizado desde los params de la URL. */
export type SupportContext = {
	fromPath: string;
	topic: SupportTopicValue;
};

/** Datos del usuario relevantes para soporte. Subconjunto de `SessionUser`. */
export type SupportUser = {
	email: string;
	role: "owner" | "organizer";
};

export type SupportTopicOption = { value: SupportTopicValue; label: string };

/** ViewModel que consume `SupportCard` — sin DTOs ni lógica, solo lo que se renderiza. */
export type SupportView = {
	email: string;
	/** mailto de respaldo, por si el envío desde la app falla. */
	mailtoHref: string;
	initialTopic: SupportTopicValue;
	fromPath: string;
	topicOptions: readonly SupportTopicOption[];
	responseTime: string;
	checklist: readonly string[];
};
