import type { PlateResult } from '@/lib/scoring/plateChecker';

interface PlateCheckerProps {
  result: PlateResult;
}

/**
 * Renders the Mediterranean plate target as a stacked horizontal bar
 * versus the user's actual proportions, with a short verdict.
 */
export function PlateChecker({ result }: PlateCheckerProps) {
  const { vegPct, proteinPct, carbPct, otherPct, balanced, tips } = result;

  return (
    <div className="card p-5 space-y-4">
      <div>
        <p className="text-xs uppercase tracking-widest text-olive-700">Mediterranean plate</p>
        <h4 className="h-display text-lg mt-1">
          {balanced ? 'Well balanced' : 'Could be more balanced'}
        </h4>
      </div>

      <div>
        <p className="text-xs text-muted mb-1">Target</p>
        <div className="flex h-3 rounded-full overflow-hidden">
          <div className="bg-olive-500" style={{ width: '50%' }} />
          <div className="bg-terracotta" style={{ width: '25%' }} />
          <div className="bg-olive-200" style={{ width: '25%' }} />
        </div>
        <div className="flex justify-between text-[10px] text-muted mt-1">
          <span>½ veg</span>
          <span>¼ protein</span>
          <span>¼ carbs</span>
        </div>
      </div>

      <div>
        <p className="text-xs text-muted mb-1">Your plate</p>
        <div className="flex h-3 rounded-full overflow-hidden bg-olive-50">
          <div className="bg-olive-500" style={{ width: `${vegPct * 100}%` }} />
          <div className="bg-terracotta" style={{ width: `${proteinPct * 100}%` }} />
          <div className="bg-olive-200" style={{ width: `${carbPct * 100}%` }} />
          <div className="bg-muted/40" style={{ width: `${otherPct * 100}%` }} />
        </div>
        <div className="flex justify-between text-[10px] text-muted mt-1">
          <span>{Math.round(vegPct * 100)}%</span>
          <span>{Math.round(proteinPct * 100)}%</span>
          <span>{Math.round(carbPct * 100)}%</span>
          <span>{Math.round(otherPct * 100)}%</span>
        </div>
      </div>

      <ul className="text-sm text-ink/80 space-y-1.5 list-disc pl-5">
        {tips.map((t, i) => (
          <li key={i}>{t}</li>
        ))}
      </ul>
    </div>
  );
}
