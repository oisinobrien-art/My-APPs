import { createHash } from "crypto";

/**
 * Webflow's Data API has no per-site "brand color" field (the prototype's
 * swatches were sample data). We deterministically derive one from the
 * site id instead, so the same site always gets the same color across
 * syncs and across the picker/table screens.
 */
const PALETTE = ["#146EF5", "#7A3DFF", "#FF6B00", "#00A656", "#E5484D", "#C2255C", "#0091AE", "#9A6700"];

export function colorForSiteId(siteId: string): string {
  const hash = createHash("sha256").update(siteId).digest();
  const index = (hash[0] ?? 0) % PALETTE.length;
  return PALETTE[index]!;
}
