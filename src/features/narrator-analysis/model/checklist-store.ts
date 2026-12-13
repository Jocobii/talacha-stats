/**
 * features/narrator-analysis/model/checklist-store.ts
 *
 * Almacén externo mínimo (localStorage) para `useSyncExternalStore`. Si el navegador
 * bloquea el almacenamiento (modo privado), cae a memoria: funciona en esta sesión.
 */

const listeners = new Set<() => void>();
const memory = new Map<string, string>();

export function readRaw(key: string): string | null {
	try {
		return window.localStorage.getItem(key);
	} catch {
		return memory.get(key) ?? null;
	}
}

export function writeRaw(key: string, raw: string): void {
	memory.set(key, raw);
	try {
		window.localStorage.setItem(key, raw);
	} catch {
		// Sin almacenamiento: se queda en memoria.
	}
	listeners.forEach((notify) => notify());
}

export function subscribe(onChange: () => void): () => void {
	listeners.add(onChange);
	// Cambios hechos desde otra pestaña.
	window.addEventListener("storage", onChange);
	return () => {
		listeners.delete(onChange);
		window.removeEventListener("storage", onChange);
	};
}
