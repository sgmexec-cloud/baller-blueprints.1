import { useMemo, useState } from 'react';
import { X, ArrowRight, Sparkles, Star, Copy, Check, Download } from 'lucide-react';
import { buildLevelRoadmap, type RoadmapStep, type LevelRoadmapResult } from '@/utils/levelRoadmap';

interface LevelRoadmapModalProps {
  isOpen: boolean;
  onClose: () => void;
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

function consolidateLevelSteps(steps: RoadmapStep[]) {
  const map = new Map<string, { kind: 'stat' | 'star'; name: string; from: number; to: number; cost: number }>();
  for (const s of steps) {
    const key = `${s.kind}:${s.name}`;
    const prev = map.get(key);
    if (prev) {
      prev.to = Math.max(prev.to, s.to);
      prev.cost += s.cost;
    } else {
      map.set(key, { kind: s.kind, name: s.name, from: s.from, to: s.to, cost: s.cost });
    }
  }
  return Array.from(map.values());
}

function formatRoadmapText(archetype: string, targetLevel: number, roadmap: LevelRoadmapResult): string {
  const lines: string[] = [
    `ClubsDNA Level Roadmap — ${archetype || 'Build'} (Lv 1 → Lv ${targetLevel})`,
    `Total AP Planned: ${roadmap.totalApPlanned}`,
    '',
  ];
  for (const g of roadmap.groups) {
    lines.push(`=== ${g.label} (${g.totalApSpent} AP spent, ${g.endingBankedAp} banked) ===`);
    if (g.milestones.length > 0) lines.push(`Unlocks: ${g.milestones.join(' • ')}`);
    if (g.upgrades.length === 0) {
      lines.push('• Bank AP for upcoming upgrades');
    } else {
      for (const u of g.upgrades) {
        lines.push(`• ${u.name}: ${u.from} → ${u.to} (${u.cost} AP)`);
      }
    }
    lines.push('');
  }
  return lines.join('\n').trim();
}

async function saveRoadmapAsImage(archetype: string, targetLevel: number, roadmap: LevelRoadmapResult) {
  const width = 1080;
  const pad = 64;
  const lineH = 42;

  // Measure height first
  let height = 220;
  for (const g of roadmap.groups) {
    height += 68;
    if (g.milestones.length > 0) height += 38;
    height += Math.max(1, g.upgrades.length) * lineH + 36;
  }
  height += 80;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background
  ctx.fillStyle = '#080B14';
  ctx.fillRect(0, 0, width, height);

  // Header
  ctx.fillStyle = '#21E6A4';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('CLUBSDNA LEVEL ROADMAP', pad, 76);

  ctx.fillStyle = '#F4F7FB';
  ctx.font = 'bold 46px system-ui, sans-serif';
  ctx.fillText(`${archetype || 'Build'} • Lv 1 → Lv ${targetLevel}`, pad, 134);

  ctx.fillStyle = '#8E9AAF';
  ctx.font = '600 24px system-ui, sans-serif';
  ctx.fillText(`Total AP Planned: ${roadmap.totalApPlanned}`, pad, 176);

  let y = 220;
  for (const g of roadmap.groups) {
    const boxH = 54 + (g.milestones.length > 0 ? 36 : 0) + Math.max(1, g.upgrades.length) * lineH + 20;

    ctx.fillStyle = '#131A2A';
    ctx.strokeStyle = '#26334A';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(pad, y, width - pad * 2, boxH, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#F4F7FB';
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.fillText(g.label, pad + 24, y + 40);

    ctx.fillStyle = '#8E9AAF';
    ctx.font = '600 22px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${g.totalApSpent} AP • ${g.endingBankedAp} banked`, width - pad - 24, y + 40);
    ctx.textAlign = 'left';

    let rowY = y + 76;
    if (g.milestones.length > 0) {
      ctx.fillStyle = '#facc15';
      ctx.font = '600 21px system-ui, sans-serif';
      ctx.fillText(`★ ${g.milestones.join('  •  ')}`, pad + 24, rowY);
      rowY += 36;
    }

    if (g.upgrades.length === 0) {
      ctx.fillStyle = '#59657A';
      ctx.font = 'italic 22px system-ui, sans-serif';
      ctx.fillText('Save AP for upcoming upgrades.', pad + 24, rowY + 4);
    } else {
      for (const u of g.upgrades) {
        ctx.fillStyle = '#E2E8F0';
        ctx.font = '600 24px system-ui, sans-serif';
        ctx.fillText(u.name, pad + 24, rowY + 4);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#21E6A4';
        ctx.font = 'bold 24px monospace';
        ctx.fillText(`${u.from} → ${u.to}  (${u.cost} AP)`, width - pad - 24, rowY + 4);
        ctx.textAlign = 'left';
        rowY += lineH;
      }
    }

    y += boxH + 24;
  }

  ctx.fillStyle = '#59657A';
  ctx.font = '600 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('clubsdna.co.uk', width / 2, height - 32);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return;

  const fileName = `${(archetype || 'build').toLowerCase().replace(/\s+/g, '-')}-lv${targetLevel}-roadmap.png`;
  const file = new File([blob], fileName, { type: 'image/png' });

  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: `${archetype} Level Roadmap` });
      return;
    } catch {
      // User cancelled share sheet or browser fell back
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

export function LevelRoadmapModal({
  isOpen,
  onClose,
  archetype,
  targetLevel,
  addedPoints,
  smLevel,
  wfLevel,
  baseStats,
  equippedPlaystyles,
  equippedSpecialization,
  progressionData,
}: LevelRoadmapModalProps) {
  const [view, setView] = useState<'milestones' | 'levels'>('milestones');
  const [copied, setCopied] = useState(false);
  const [savingImg, setSavingImg] = useState(false);

  const roadmap = useMemo(() => {
    if (!isOpen) return null;
    return buildLevelRoadmap({
      archetype,
      targetLevel,
      addedPoints,
      smLevel,
      wfLevel,
      baseStats,
      equippedPlaystyles,
      equippedSpecialization,
      progressionData,
    });
  }, [
    isOpen,
    archetype,
    targetLevel,
    addedPoints,
    smLevel,
    wfLevel,
    baseStats,
    equippedPlaystyles,
    equippedSpecialization,
    progressionData,
  ]);

  if (!isOpen || !roadmap) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatRoadmapText(archetype, targetLevel, roadmap));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const handleSaveImage = async () => {
    setSavingImg(true);
    try {
      await saveRoadmapAsImage(archetype, targetLevel, roadmap);
    } finally {
      setSavingImg(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4">
      <div className="w-full max-w-lg max-h-[88vh] flex flex-col rounded-t-2xl sm:rounded-2xl bg-zinc-950 border border-zinc-800 text-zinc-100 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
          <div>
            <h2 className="text-base font-bold tracking-tight">Level-by-Level Roadmap</h2>
            <p className="text-xs text-zinc-400">
              {archetype || 'Build'} • Lv 1 → Lv {targetLevel} • {roadmap.totalApPlanned} AP planned
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
            aria-label="Close roadmap"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* View Toggle */}
        <div className="px-4 py-2.5 border-b border-zinc-800/80 flex items-center gap-2 bg-zinc-900/40">
          <button
            onClick={() => setView('milestones')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition ${
              view === 'milestones'
                ? 'bg-emerald-500 text-zinc-950'
                : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
            }`}
          >
            Milestones
          </button>
          <button
            onClick={() => setView('levels')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition ${
              view === 'levels'
                ? 'bg-emerald-500 text-zinc-950'
                : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
            }`}
          >
            Every Level (1–{targetLevel})
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {roadmap.totalPlannedPoints === 0 ? (
            <div className="text-center py-10 text-sm text-zinc-400">
              Add some attribute points or generate a build first to see your levelling roadmap.
            </div>
          ) : view === 'milestones' ? (
            roadmap.groups.map((group) => (
              <div
                key={group.label}
                className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-white">{group.label}</span>
                  <span className="text-[11px] font-medium text-zinc-400">
                    {group.totalApSpent} AP spent • {group.endingBankedAp} banked
                  </span>
                </div>

                {group.milestones.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {group.milestones.map((m) => (
                      <span
                        key={m}
                        className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[10px] font-semibold text-amber-300"
                      >
                        <Sparkles className="w-3 h-3" />
                        {m}
                      </span>
                    ))}
                  </div>
                )}

                {group.upgrades.length === 0 ? (
                  <p className="text-xs text-zinc-500 italic">Save AP for upcoming upgrades.</p>
                ) : (
                  <div className="space-y-1.5">
                    {group.upgrades.map((u) => (
                      <div
                        key={`${u.kind}-${u.name}`}
                        className="flex items-center justify-between text-xs bg-zinc-950/60 border border-zinc-800/70 rounded-lg px-2.5 py-1.5"
                      >
                        <div className="flex items-center gap-1.5 font-medium text-zinc-200">
                          {u.kind === 'star' && <Star className="w-3.5 h-3.5 text-amber-400" />}
                          <span>{u.name}</span>
                        </div>
                        <div className="flex items-center gap-2 text-zinc-300 font-mono">
                          <span>{u.from}</span>
                          <ArrowRight className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-400 font-bold">{u.to}</span>
                          <span className="text-[10px] text-zinc-500">({u.cost} AP)</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          ) : (
            roadmap.levels.map((entry) => {
              const items = consolidateLevelSteps(entry.upgrades);
              return (
                <div
                  key={entry.level}
                  className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-3 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white bg-zinc-800 px-2 py-0.5 rounded-md">
                        Lv {entry.level}
                      </span>
                      <span className="text-[11px] text-emerald-400">+{entry.apGained} AP</span>
                    </div>
                    <span className="text-[11px] text-zinc-400">
                      Spent {entry.apSpent} • Banked {entry.bankedAp}
                    </span>
                  </div>

                  {entry.milestones.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {entry.milestones.map((m) => (
                        <span
                          key={m}
                          className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[10px] font-semibold text-amber-300"
                        >
                          <Sparkles className="w-3 h-3" />
                          {m}
                        </span>
                      ))}
                    </div>
                  )}

                  {items.length === 0 ? (
                    <p className="text-xs text-zinc-500 italic">Bank AP for the next upgrade.</p>
                  ) : (
                    <div className="space-y-1">
                      {items.map((u) => (
                        <div
                          key={`${entry.level}-${u.kind}-${u.name}`}
                          className="flex items-center justify-between text-xs bg-zinc-950/60 border border-zinc-800/60 rounded-lg px-2.5 py-1"
                        >
                          <span className="text-zinc-200 flex items-center gap-1.5">
                            {u.kind === 'star' && <Star className="w-3 h-3 text-amber-400" />}
                            {u.name}
                          </span>
                          <span className="font-mono text-zinc-300 flex items-center gap-1.5">
                            {u.from}
                            <ArrowRight className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-400 font-bold">{u.to}</span>
                            <span className="text-[10px] text-zinc-500">({u.cost} AP)</span>
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer Save Actions */}
        {roadmap.totalPlannedPoints > 0 && (
          <div className="px-4 py-3 border-t border-zinc-800 bg-zinc-900/60 flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700 transition"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied!' : 'Copy Text'}
            </button>
            <button
              onClick={handleSaveImage}
              disabled={savingImg}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-zinc-950 transition disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              {savingImg ? 'Saving…' : 'Save Image'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
