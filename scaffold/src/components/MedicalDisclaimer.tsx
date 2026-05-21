/**
 * A short, persistent reminder shown in coach chat, score detail,
 * and weekly review. Distinct from the full acceptance screen.
 */
export function MedicalDisclaimer({ tone = 'neutral' }: { tone?: 'neutral' | 'urgent' }) {
  const cls =
    tone === 'urgent'
      ? 'bg-terracotta-soft border-terracotta text-ink'
      : 'bg-olive-50 border-olive-200 text-ink/80';
  return (
    <div className={`text-xs rounded-xl border px-3 py-2 ${cls}`}>
      Healthmate offers general guidance only. It does not diagnose, interpret
      your tests, or replace your doctor or dietitian.
    </div>
  );
}
