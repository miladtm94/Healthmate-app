interface MealCardProps {
  title: string;
  slot: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  /** Optional pre-computed health-focused meal score */
  score?: number;
  description?: string;
  tags?: string[];
  prepMinutes?: number;
  onPress?: () => void;
}

const slotLabel = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
};

export function MealCard({ title, slot, score, description, tags, prepMinutes, onPress }: MealCardProps) {
  return (
    <button
      onClick={onPress}
      className="card p-4 w-full text-left active:scale-[0.99] transition"
    >
      <div className="flex justify-between items-start gap-3">
        <div className="flex-1">
          <p className="text-xs uppercase tracking-widest text-olive-700">
            {slotLabel[slot]}
          </p>
          <h3 className="h-display text-lg mt-1">{title}</h3>
          {description && (
            <p className="text-sm text-ink/70 mt-1 line-clamp-2">{description}</p>
          )}
        </div>
        {typeof score === 'number' && <ScorePill score={score} />}
      </div>

      <div className="flex flex-wrap gap-1 mt-3">
        {prepMinutes !== undefined && (
          <span className="text-xs px-2 py-0.5 rounded-full bg-olive-50 text-olive-800 border border-olive-100">
            {prepMinutes} min
          </span>
        )}
        {tags?.slice(0, 3).map((t) => (
          <span
            key={t}
            className="text-xs px-2 py-0.5 rounded-full bg-olive-50 text-olive-800 border border-olive-100"
          >
            {t.replace(/_/g, ' ')}
          </span>
        ))}
      </div>
    </button>
  );
}

function ScorePill({ score }: { score: number }) {
  const tone =
    score >= 75
      ? 'bg-olive-600 text-white'
      : score >= 50
      ? 'bg-olive-200 text-olive-900'
      : 'bg-terracotta-soft text-ink';
  return (
    <div className={`px-2.5 py-1 rounded-full text-sm font-medium ${tone}`}>
      {score}
    </div>
  );
}
