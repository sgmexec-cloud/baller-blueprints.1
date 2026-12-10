import fs from "fs/promises";
import path from "path";
import { TRPCError } from "@trpc/server";
import { normAttr } from "./cardMatcher";

/**
 * Server-side guards for the Card Matcher so the client can't inflate its own
 * AP budget, slots or stat boosts.
 */

interface ProgressionRow {
  ap: number;
  signatureSlots: number;
  standardSlots: number;
}

let progressionCache: ProgressionRow[] | null = null;

// Same column layout calculateStats already uses: p[1] = AP, p[2] = signature upgrades, p[3] = custom slots
async function loadProgression(): Promise<ProgressionRow[]> {
  if (progressionCache) return progressionCache;
  const progPath = path.join(process.cwd(), "server", "data27", "FC27_PROGRESSION.csv");
  const content = await fs.readFile(progPath, "utf-8");
  const lines = content.trim().split("\n");
  const rows: ProgressionRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const p = lines[i].split(",");
    const ap = Number(p[1]);
    const signatureSlots = Number(p[2]);
    const standardSlots = Number(p[3]);
    if (Number.isFinite(ap) && Number.isFinite(signatureSlots) && Number.isFinite(standardSlots)) {
      rows.push({ ap, signatureSlots, standardSlots });
    }
  }
  if (rows.length === 0) throw new Error("Progression CSV is empty or malformed.");
  progressionCache = rows;
  return rows;
}

/**
 * Clamps the requested AP to the real maximum and derives signature/standard
 * slots from the progression table (ignoring whatever the client sent).
 */
export async function resolveMatchLimits(
  requestedAp: number
): Promise<{ apBudget: number; signatureSlots: number; standardSlots: number }> {
  let rows: ProgressionRow[];
  try {
    rows = await loadProgression();
  } catch (e) {
    console.error("[cardMatchLimits] progression load failed:", e);
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Card matcher is temporarily unavailable.",
    });
  }

  const maxAp = Math.max(...rows.map((r) => r.ap));
  const apBudget = Math.min(maxAp, Math.max(1, Math.floor(requestedAp)));

  let signatureSlots = 0;
  let standardSlots = 0;
  for (const r of rows) {
    if (apBudget >= r.ap) {
      signatureSlots = r.signatureSlots;
      standardSlots = r.standardSlots;
    }
  }
  return { apBudget, signatureSlots, standardSlots };
}

const STAT_NAMES = [
  "Acceleration", "Sprint Speed", "Attack Positioning", "Finishing", "Shot Power",
  "Long Shots", "Volleys", "Penalties", "Vision", "Crossing", "FK Accuracy",
  "Short Passing", "Long Passing", "Curve", "Agility", "Balance", "Reactions",
  "Ball Control", "Dribbling", "Composure", "Interceptions", "Heading Accuracy",
  "Def Awareness", "Standing Tackle", "Sliding Tackle", "Jumping", "Stamina",
  "Strength", "Aggression",
];
const KNOWN_STATS = new Set(STAT_NAMES.map(normAttr));

// Generous bounds for masteries + facilities combined. Tune if legitimate setups exceed them.
const MAX_BOOST = 30;
const MIN_BOOST = -15;

/** Drops unknown stat keys, merges duplicates, and clamps each boost to a sane range. */
export function sanitizeBoosts(raw: Record<string, number> | undefined): Record<string, number> {
  const summed: Record<string, number> = {};
  for (const [key, value] of Object.entries(raw ?? {})) {
    if (!Number.isFinite(value)) continue;
    const norm = normAttr(key);
    if (!KNOWN_STATS.has(norm)) continue;
    summed[norm] = (summed[norm] || 0) + value;
  }
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(summed)) {
    out[k] = Math.min(MAX_BOOST, Math.max(MIN_BOOST, Math.round(v)));
  }
  return out;
}
