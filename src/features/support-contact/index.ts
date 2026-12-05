/**
 * features/support-contact/index.ts — soporte para organizadores.
 * Ver docs/SOPORTE-CONTACTO.md.
 *
 * Solo lo que usan otras capas (page.tsx y el route). Lo interno del slice
 * se importa por ruta relativa.
 *
 * NOTA: send-support-request.ts toca la BD y Resend (server-only) y NO se
 * re-exporta aquí (regla del split barrel). El route lo importa por ruta
 * directa: `@/features/support-contact/send-support-request`.
 */
export { SupportCard } from "./ui/SupportCard";
export { getSupportEmail } from "./lib/support-email";
export { parseSupportParams } from "./lib/support-params";
export { mapSupportView } from "./lib/map-support-view";
export { SupportRequestSchema } from "./model/support-form-schema";
