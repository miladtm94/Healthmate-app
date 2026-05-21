import Link from 'next/link';

/**
 * Log entry hub. Real wiring opens dedicated subroutes:
 *   /log/meal  — photo or manual; runs scoring engine on save
 *   /log/weight — writes health_metrics
 *   /log/waist — writes health_metrics
 *   /log/activity — writes activity_logs
 *   /log/habits — toggles habit_logs for today
 */
export default function LogPage() {
  return (
    <div className="px-5 pt-6 space-y-6">
      <header>
        <p className="text-sm text-olive-700">Log</p>
        <h1 className="h-display text-3xl">What would you like to add?</h1>
      </header>

      <section className="grid grid-cols-2 gap-3">
        <LogTile href="/log/meal" title="Meal" hint="Photo or manual entry" />
        <LogTile href="/log/weight" title="Weight" hint="Once a week is plenty" />
        <LogTile href="/log/waist" title="Waist" hint="Track around your navel" />
        <LogTile href="/log/activity" title="Movement" hint="Walk, swim, strength, yoga" />
        <LogTile href="/log/habits" title="Today's habits" hint="Quick checklist" />
        <LogTile href="/log/water" title="Water" hint="Optional — only if it helps" />
      </section>

      <p className="text-xs text-muted pt-2">
        You don't have to log everything every day. Consistency, not
        perfection, is what changes habits.
      </p>
    </div>
  );
}

function LogTile({ href, title, hint }: { href: string; title: string; hint: string }) {
  return (
    <Link href={href} className="card p-4 flex flex-col gap-1 active:scale-[0.99] transition">
      <span className="h-display text-lg">{title}</span>
      <span className="text-xs text-muted">{hint}</span>
    </Link>
  );
}
