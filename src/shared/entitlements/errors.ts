/**
 * shared/entitlements/errors.ts
 *
 * Contrato de error "módulo no habilitado". Vive en shared porque lo usan el
 * servidor (guards, routes) Y el cliente (apiFetch): un cliente no puede
 * importar de features/entitlements sin arrastrar código server.
 */

/** Código estable que el cliente usa para reconocer "módulo no habilitado". */
export const FEATURE_NOT_ENTITLED_CODE = "FEATURE_NOT_ENTITLED" as const;

export const FEATURE_NOT_ENTITLED_MESSAGE = "Esta organización no tiene habilitado este módulo.";
