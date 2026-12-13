/**
 * shared/api/client.ts
 *
 * Cliente HTTP para Client Components.
 *
 * Encapsula el patrón estándar de fetch hacia las API Routes internas:
 * serialización del body, headers JSON y lectura de la respuesta tipada
 * { ok, data } / { ok, error } que devuelve el backend.
 *
 * Uso obligatorio en todo Client Component que haga mutaciones o lecturas
 * a rutas internas. NO usar fetch() desnudo en el frontend.
 *
 * Para Server Components que necesiten reenviar cookies usar `serverFetch`
 * de shared/lib/server-fetch.ts — este módulo es solo para el cliente.
 */

// ---------------------------------------------------------------------------
// Tipos públicos — re-exportar para que los callsites no importen desde aquí
// ---------------------------------------------------------------------------

export type ApiSuccess<T> = { ok: true; data: T };
/** `code` es opcional: lo copia apiFetch cuando el backend lo manda (ej. FEATURE_NOT_ENTITLED). */
export type ApiError = { ok: false; error: string; code?: string };
export type ApiResult<T> = ApiSuccess<T> | ApiError;

export type ApiSuccessPaginated<T> = {
	ok: true;
	data: T[];
	meta: import("@/shared/lib/pagination").PaginationMeta;
};
export type ApiPaginatedResult<T> = ApiSuccessPaginated<T> | ApiError;

// ---------------------------------------------------------------------------
// Helpers de narrowing — usar en callsites para mayor claridad
// ---------------------------------------------------------------------------

export function isApiSuccess<T>(result: ApiResult<T>): result is ApiSuccess<T> {
	return result.ok === true;
}

// ---------------------------------------------------------------------------
// Opciones — igual que RequestInit pero body siempre como objeto plano
// ---------------------------------------------------------------------------

type FetchOptions = Omit<RequestInit, "body"> & {
	body?: Record<string, unknown>;
};

// ---------------------------------------------------------------------------
// Construcción del error — copia `code` solo si es string
// ---------------------------------------------------------------------------

function buildApiError(payload: unknown): ApiError {
	const { error, code } = payload as { error?: string; code?: unknown };
	return {
		ok: false,
		error: error ?? "Error inesperado",
		...(typeof code === "string" ? { code } : {}),
	};
}

// ---------------------------------------------------------------------------
// Implementación principal
// ---------------------------------------------------------------------------

/**
 * Hace una petición a una API Route interna y devuelve un ApiResult<T>.
 *
 * - Serializa `body` como JSON automáticamente.
 * - Preserva el mensaje de error del backend tal como viene.
 * - Errores de red (sin conexión, CORS) se propagan como excepción para que
 *   el componente los maneje con try/catch si lo necesita.
 *
 * @example
 * const result = await apiFetch<SeedResult>("/api/seed-liga", {
 *   method: "POST",
 *   body: { ...form, organizationId: form.organizationId || undefined },
 * });
 *
 * if (!result.ok) {
 *   setError(result.error);
 * } else {
 *   setResult(result.data);
 * }
 */
export async function apiFetch<T>(url: string, options: FetchOptions = {}): Promise<ApiResult<T>> {
	const { body, headers, ...rest } = options;

	const res = await fetch(url, {
		...rest,
		headers: {
			"Content-Type": "application/json",
			...headers,
		},
		body: body !== undefined ? JSON.stringify(body) : undefined,
	});

	const payload: unknown = await res.json();

	if (!res.ok || !(payload as { ok?: boolean }).ok) {
		return buildApiError(payload);
	}

	return { ok: true, data: (payload as { data: T }).data };
}

/**
 * Variante de `apiFetch` para rutas que responden con `apiSuccessPaginated`
 * (`{ ok, data, meta }`). `apiFetch` normal descarta `meta`; úsala cuando el
 * caller necesite `total`/`hasNext` (p. ej. contador "X de Y" o "cargar más").
 */
export async function apiFetchPaginated<T>(
	url: string,
	options: FetchOptions = {},
): Promise<ApiPaginatedResult<T>> {
	const { body, headers, ...rest } = options;

	const res = await fetch(url, {
		...rest,
		headers: {
			"Content-Type": "application/json",
			...headers,
		},
		body: body !== undefined ? JSON.stringify(body) : undefined,
	});

	const payload: unknown = await res.json();

	if (!res.ok || !(payload as { ok?: boolean }).ok) {
		return buildApiError(payload);
	}

	const typed = payload as {
		data: T[];
		meta: import("@/shared/lib/pagination").PaginationMeta;
	};
	return { ok: true, data: typed.data, meta: typed.meta };
}

/**
 * Variante para subir archivos (multipart/form-data). `apiFetch` serializa JSON
 * y no sirve para `File`; usa esta para uploads. No setea Content-Type a
 * propósito: el browser agrega el boundary correcto del FormData.
 *
 * Devuelve el mismo `ApiResult<T>` y respeta el error del backend.
 */
export async function apiUpload<T>(url: string, formData: FormData): Promise<ApiResult<T>> {
	const res = await fetch(url, { method: "POST", body: formData });
	const payload: unknown = await res.json();

	if (!res.ok || !(payload as { ok?: boolean }).ok) {
		return buildApiError(payload);
	}

	return { ok: true, data: (payload as { data: T }).data };
}
