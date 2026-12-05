import { z } from "zod";

/** Contrato de `POST /api/support` (§7.4). Fuente única para el route y el hook. */
export const SupportRequestSentSchema = z.object({ sent: z.literal(true) });
export type SupportRequestSent = z.infer<typeof SupportRequestSentSchema>;
