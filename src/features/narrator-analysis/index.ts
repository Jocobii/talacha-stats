/**
 * features/narrator-analysis — punto de import público de la feature (§3.6).
 *
 * Motor agnóstico + pipelines de datos: Excel público y BD por liga
 * (`lib/get-matchup-analysis.ts`, solo servidor — no se re-exporta aquí).
 * Ver docs/ANALISIS-PREPARTIDO-V2.md.
 */

// Motor puro
export { computeNarratorAnalysis } from "./analysis";

// Pipeline Excel
export { parseExcel } from "./lib/parse-excel";
export { detectColumns } from "./lib/detect-columns";
export { normalizeStandings } from "./lib/normalize-standings";
export { buildInputFromExcel, type BuildInputFromExcelArgs } from "./lib/build-input-from-excel";

// Constantes públicas (límites del endpoint)
export { EXCEL_LIMITS, COLUMN_SYNONYMS } from "./constants";

// Export de assets — NO se re-exportan aquí a propósito: `export-pdf.ts` usa
// `pdfkit` (Node puro) y `export-png.tsx` usa `next/og`. Si el barrel los
// re-exporta, cualquier Client Component que importe desde aquí (como
// AnalysisView, más abajo) arrastraría esas deps server-only al bundle del
// navegador. El route de export ya los importa por ruta directa:
// `@/features/narrator-analysis/export-pdf` / `.../export-png`.

// ── Flujo BD (/{liga}/analisis) — matchup pre-partido ──────────────────────────────
export { NarratorReport } from "./ui/NarratorReport";
export { NarratorReportActions } from "./ui/NarratorReportActions";
export type { TeamOption } from "./types";

// Selector móvil de partido (pastillas de liga + lista de equipos)
export { MatchupSelector, LeaguePills } from "./ui/selector";
export type { SelectorLabels, LeaguePill } from "./ui/selector";

// Reporte V3 (encabezado fijo, pestañas y vista Narrador)
export { ReportHeader, ReportContext, NarratorTab, TechnicalTab } from "./ui/report";
export { resolveReportParams } from "./lib/resolve-report-params";
export { mapReportView } from "./lib/map-report-view";
