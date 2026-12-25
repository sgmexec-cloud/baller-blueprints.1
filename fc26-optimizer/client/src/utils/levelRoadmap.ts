import { ARCHETYPE_STAR_CAPS, STAR_UPGRADE_COSTS } from '@/constants/archetypeData';
import { getApCost, getStatCaps } from '@/utils/builderUtils';
import { SPECIALIZATIONS_DATA, PLAYSTYLES_DATA } from '@/constants/playstylesData';

export interface RoadmapStep {
  kind: 'stat' | 'star';
  name: string;
  from: number;
  to: number;
  cost: number;
}

export interface RoadmapLevelEntry {
  level: number;
  apGained: number;
  apAvailable: number;
  apSpent: number;
  bankedAp: number;
  upgrades: RoadmapStep[];
  milestones: string[];
}

export interface RoadmapMilestoneGroup {
  label: string;
  fromLevel: number;
  toLevel: number;
  totalApSpent: number;
  endingBankedAp: number;
  milestones: string[];
  /** Consolidated stat changes across the range (e.g., Finishing 74 -> 82) */
  upgrades: { kind: 'stat' | 'star'; name: string; from: number; to: number; count: number; cost: number }[];
}

export interface LevelRoadmapResult {
  levels: RoadmapLevelEntry[];
  groups: RoadmapMilestoneGroup[];
  totalPlannedPoints: number;
  totalApPlanned: number;
}

export interface BuildRoadmapInput {
  archetype: string;
  targetLevel: number;
  addedPoints: Record<string, number>;
  smLevel: number;
  wfLevel: number;
  baseStats: Record<string, number>;
  equippedPlaystyles: string[];
  equippedSpecialization: string | null;
  progressionData?: Record<number, { apAvailable?: number; slotUnlocks?: number; sigUpgrades?: number }> | null;
}

const USABILITY_PRIORITY = new Set(['Stamina', 'Acceleration', 'Sprint Speed']);

function getCumulativeAp(
  lvl: number,
  progressionData?: BuildRoadmapInput['progressionData']
): number {
  if (lvl <= 0) return 0;
  return progressionData?.[lvl]?.apAvailable ?? Math.floor(lvl * 1.5) + 10;
}

/** Collects raw attribute minimums required by the equipped Specialisation */
function getSpecRequirements(archetype: string, specName: string | null): Map<string, number> {
  const reqs = new Map<string, number>();
  if (!specName) return reqs;
  const spec = (SPECIALIZATIONS_DATA[archetype] || []).find(
    (s: any) => s.name?.toLowerCase() === specName.toLowerCase()
  );
  if (!spec?.reqs) return reqs;
  for (const r of spec.reqs) {
    if (r?.stat && typeof r.min === 'number') {
      reqs.set(r.stat, Math.max(reqs.get(r.stat) ?? 0, r.min));
    }
  }
  return reqs;
}

/** Collects raw attribute minimums required by all equipped standard PlayStyles */
function getPlaystyleRequirements(equippedPlaystyles: string[]): Map<string, number> {
  const reqs = new Map<string, number>();
  if (!equippedPlaystyles || equippedPlaystyles.length === 0) return reqs;

  const list: any[] = Array.isArray(PLAYSTYLES_DATA)
    ? PLAYSTYLES_DATA
    : Object.values(PLAYSTYLES_DATA || {}).flat();

  for (const psName of equippedPlaystyles) {
    if (!psName) continue;
    const clean = psName.replace(/\+/g, '').trim().toLowerCase();
    const match = list.find(
      (p: any) => String(p?.name ?? p?.Playstyle ?? '').replace(/\+/g, '').trim().toLowerCase() === clean
    );
    if (!match?.reqs || !Array.isArray(match.reqs)) continue;
    for (const r of match.reqs) {
      if (r?.stat && typeof r.min === 'number') {
        reqs.set(r.stat, Math.max(reqs.get(r.stat) ?? 0, r.min));
      }
    }
  }
  return reqs;
}

export function buildLevelRoadmap(input: BuildRoadmapInput): LevelRoadmapResult {
  const {
    archetype,
    targetLevel,
    addedPoints,
    smLevel,
    wfLevel,
    baseStats,
    equippedPlaystyles,
    equippedSpecialization,
    progressionData,
  } = input;

  const starCaps = ARCHETYPE_STAR_CAPS[archetype] || ARCHETYPE_STAR_CAPS['Finisher'];
  const specReqs = getSpecRequirements(archetype, equippedSpecialization);
  const psReqs = getPlaystyleRequirements(equippedPlaystyles);

  // Merge Specialisation & PlayStyle minimums into a single priority target map
  const unlockReqs = new Map<string, number>(specReqs);
  for (const [stat, minVal] of psReqs.entries()) {
    unlockReqs.set(stat, Math.max(unlockReqs.get(stat) ?? 0, minVal));
  }

  // Track running state for stars & attributes
  let curSm = starCaps.sm.min;
  let curWf = starCaps.wf.min;
  const curAdded: Record<string, number> = {};
  const rawBase: Record<string, number> = {};

  for (const [stat, pts] of Object.entries(addedPoints)) {
    if (pts <= 0) continue;
    const caps = getStatCaps(archetype, stat);
    rawBase[stat] = caps.min || baseStats[stat] || 70;
    curAdded[stat] = 0;
  }

  // Build ordered priority queue of individual 1-point steps
  const queue: RoadmapStep[] = [];

  // 1) Stars first (Skill Moves, then Weak Foot)
  const smCosts = STAR_UPGRADE_COSTS[starCaps.sm.tier] || {};
  while (curSm < smLevel) {
    const next = curSm + 1;
    queue.push({
      kind: 'star',
      name: 'Skill Moves',
      from: curSm,
      to: next,
      cost: smCosts[next] ?? 0,
    });
    curSm = next;
  }

  const wfCosts = STAR_UPGRADE_COSTS[starCaps.wf.tier] || {};
  while (curWf < wfLevel) {
    const next = curWf + 1;
    queue.push({
      kind: 'star',
      name: 'Weak Foot',
      from: curWf,
      to: next,
      cost: wfCosts[next] ?? 0,
    });
    curWf = next;
  }

  // 2) Push stat steps in priority order:
  //    a) PlayStyle & Specialisation prerequisites
  //    b) Usability stats (Stamina, Acceleration, Sprint Speed)
  //    c) Highest-invested attributes first (cheapest step first when tied)
  const statsList = Object.entries(addedPoints)
    .filter(([, pts]) => pts > 0)
    .map(([stat, totalPts]) => ({ stat, totalPts, reqMin: unlockReqs.get(stat) ?? 0 }))
    .sort((a, b) => {
      const aReq = a.reqMin > 0 ? 1 : 0;
      const bReq = b.reqMin > 0 ? 1 : 0;
      if (aReq !== bReq) return bReq - aReq;

      const aUsab = USABILITY_PRIORITY.has(a.stat) ? 1 : 0;
      const bUsab = USABILITY_PRIORITY.has(b.stat) ? 1 : 0;
      if (aUsab !== bUsab) return bUsab - aUsab;

      return b.totalPts - a.totalPts;
    });

  // First push PlayStyle & Specialisation prerequisite steps up to reqMin
  for (const item of statsList) {
    if (item.reqMin <= 0) continue;
    const base = rawBase[item.stat];
    const targetPts = Math.min(item.totalPts, Math.max(0, item.reqMin - base));
    while (curAdded[item.stat] < targetPts) {
      const fromLvl = base + curAdded[item.stat];
      const toLvl = fromLvl + 1;
      const cost = getApCost(archetype, item.stat, toLvl);
      queue.push({ kind: 'stat', name: item.stat, from: fromLvl, to: toLvl, cost });
      curAdded[item.stat] += 1;
    }
  }

  // Then push all remaining invested points round-robin weighted by priority order
  let remaining = true;
  while (remaining) {
    remaining = false;
    for (const item of statsList) {
      if (curAdded[item.stat] >= item.totalPts) continue;
      const base = rawBase[item.stat];
      const fromLvl = base + curAdded[item.stat];
      const toLvl = fromLvl + 1;
      const cost = getApCost(archetype, item.stat, toLvl);
      queue.push({ kind: 'stat', name: item.stat, from: fromLvl, to: toLvl, cost });
      curAdded[item.stat] += 1;
      remaining = true;
    }
  }

  // Walk through levels 1 -> targetLevel
  const levels: RoadmapLevelEntry[] = [];
  let qIndex = 0;
  let bankedAp = 0;
  let prevAp = 0;
  let totalApPlanned = 0;

  for (let lvl = 1; lvl <= Math.max(1, targetLevel); lvl++) {
    const cumAp = getCumulativeAp(lvl, progressionData);
    const apGained = Math.max(0, cumAp - prevAp);
    prevAp = cumAp;

    const apAvailable = bankedAp + apGained;
    let apLeft = apAvailable;
    const upgrades: RoadmapStep[] = [];
    const milestones: string[] = [];

    if (lvl === 10) milestones.push('Mastery Lv 10');
    if (lvl === 20) milestones.push('PlayStyle+ Upgrade');
    if (lvl === 30) milestones.push('Mastery Lv 30 (+2)');
    if (lvl === 55) milestones.push('Mastery Lv 55 (+1) & PS+ Upgrade');
    if (lvl === 70) milestones.push('Max Level (70)');

    while (qIndex < queue.length && queue[qIndex].cost <= apLeft) {
      const step = queue[qIndex];
      upgrades.push(step);
      apLeft -= step.cost;
      totalApPlanned += step.cost;
      qIndex++;
    }

    bankedAp = apLeft;

    levels.push({
      level: lvl,
      apGained,
      apAvailable,
      apSpent: apAvailable - bankedAp,
      bankedAp,
      upgrades,
      milestones,
    });
  }

  // Group into FC 27 Season 3 milestone bands
  const bandDefs = [
    { label: 'Levels 1–10', fromLevel: 1, toLevel: 10 },
    { label: 'Levels 11–20', fromLevel: 11, toLevel: 20 },
    { label: 'Levels 21–30', fromLevel: 21, toLevel: 30 },
    { label: 'Levels 31–55', fromLevel: 31, toLevel: 55 },
    { label: 'Levels 56–70', fromLevel: 56, toLevel: 70 },
  ];

  const groups: RoadmapMilestoneGroup[] = bandDefs
    .filter((b) => b.fromLevel <= targetLevel)
    .map((band) => {
      const slice = levels.filter((l) => l.level >= band.fromLevel && l.level <= band.toLevel);
      const map = new Map<
        string,
        { kind: 'stat' | 'star'; name: string; from: number; to: number; count: number; cost: number }
      >();
      const milestones: string[] = [];
      let totalApSpent = 0;

      for (const entry of slice) {
        totalApSpent += entry.apSpent;
        milestones.push(...entry.milestones);
        for (const u of entry.upgrades) {
          const key = `${u.kind}:${u.name}`;
          const existing = map.get(key);
          if (existing) {
            existing.to = Math.max(existing.to, u.to);
            existing.count += 1;
            existing.cost += u.cost;
          } else {
            map.set(key, {
              kind: u.kind,
              name: u.name,
              from: u.from,
              to: u.to,
              count: 1,
              cost: u.cost,
            });
          }
        }
      }

      return {
        label: `${band.label.replace(String(band.toLevel), String(Math.min(band.toLevel, targetLevel)))}`,
        fromLevel: band.fromLevel,
        toLevel: Math.min(band.toLevel, targetLevel),
        totalApSpent,
        endingBankedAp: slice[slice.length - 1]?.bankedAp ?? 0,
        milestones: Array.from(new Set(milestones)),
        upgrades: Array.from(map.values()).sort((a, b) => (a.kind === b.kind ? b.cost - a.cost : a.kind === 'star' ? -1 : 1)),
      };
    });

  return {
    levels,
    groups,
    totalPlannedPoints: queue.length,
    totalApPlanned,
  };
}
