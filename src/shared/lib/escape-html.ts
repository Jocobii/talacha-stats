/**
 * shared/lib/escape-html.ts
 * Escapa texto para insertarlo de forma segura en HTML (p. ej. plantillas de
 * correo con contenido escrito por el usuario). Sin esto, un mensaje con
 * `<a href=…>` o `<img onerror=…>` se renderizaría tal cual en el buzón.
 */

const HTML_ESCAPES: Record<string, string> = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	'"': "&quot;",
	"'": "&#39;",
};

export function escapeHtml(value: string): string {
	return value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);
}
