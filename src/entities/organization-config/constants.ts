/**
 * entities/organization-config/constants.ts
 *
 * Duración fija de la tarjeta azul cuando `blueCardMeaning = "temp"`:
 * expulsión temporal de 5 minutos. No es configurable por organización ni
 * por liga — es una convención fija del reglamento amateur mexicano, la
 * misma en todas las ligas que usan la tarjeta azul como expulsión
 * temporal. Fuente única: no hardcodear "5 min" en ningún componente — tanto
 * el reglamento público (docs/ORG-SITE-IMPLEMENTATION-PLAN.md §6.6) como
 * cualquier UI de disciplina/cédula que la muestre importan esta constante.
 */
export const BLUE_CARD_TEMP_DURATION_MINUTES = 5;
