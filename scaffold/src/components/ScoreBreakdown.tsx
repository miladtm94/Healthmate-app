import type { ComponentDelta } from '@/lib/scoring/mealScore';

interface ScoreBreakdownProps {
  score: number;
  components: ComponentDelta[];
}

export function ScoreBreakdown({ score, components }: ScoreBreakdownProps) {
  const positives = components.filter((c) => c.delta > 0).sort((a, b) => b.delta - a.delta);
  const negatives = components.filter((c) => c.delta < 0).sort((a, b) => a.delta - b.delta);

  return (
    <div className="space-y-5">
      <div className="card p-5 text-center">
        <p className="text-xs uppercase tracking-widest text-olive-700">Health-focused score</p>
        <p className="h-display text-6xl my-2">{score}</p>
        <p className="text-xs text-muted">
          A habit-quality indicator, not a medical measure.
        </p>
      </div>

      {positives.length > 0 && (
        <section>
          <h4 className="text-sm font-medium text-olive-700 mb-2">What helped</h4>
          <div className="space-y-1">
            {positives.map((c, i) => (
              <Row key={i} label={c.reason} value={`+${c.delta}`} positive />
            ))}
          </div>
        </section>
      )}

      {negatives.length > 0 && (
        <section>
          <h4 className="text-sm font-medium text-terracotta mb-2">What pulled it down</h4>
          <div className="space-y-1">
            {negatives.map((c, i) => (
              <Row key={i} label={c.reason} value={`${c.delta}`} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Row({ label, value, positive = false }: { label: string; value: string; positive?: boolean }) {
  return (
    <div className="flex justify-between items-center text-sm border-b border-olive-100 last:border-0 py-1.5">
      <span className="text-ink/85">{label}</span>
      <span className={`font-medium ${positive ? 'text-olive-700' : 'text-terracotta'}`}>{value}</span>
    </div>
  );
}
