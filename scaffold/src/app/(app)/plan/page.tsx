'use client';

import Link from 'next/link';
import { MealCard } from '@/components/MealCard';
import { formatDateLabel, recipeById, useHealthmateStore } from '@/lib/localData';

export default function PlanPage() {
  const { state, actions } = useHealthmateStore();
  const grouped = state.plan.reduce<Record<string, typeof state.plan>>((acc, entry) => {
    acc[entry.date] = [...(acc[entry.date] ?? []), entry];
    return acc;
  }, {});

  return (
    <div className="px-5 pt-6 space-y-6">
      <header className="flex justify-between items-baseline">
        <div>
          <p className="text-sm text-olive-700">This week's plan</p>
          <h1 className="h-display text-3xl">{state.planDays}-day plan</h1>
        </div>
        <Link href="/plan/prep" className="btn-secondary !py-2 !px-3 text-sm">
          Prep
        </Link>
      </header>

      <div className="flex gap-2">
        {([3, 5, 7] as const).map((days) => (
          <button
            key={days}
            onClick={() => actions.setPlanDays(days)}
            className={`flex-1 p-2 rounded-xl text-sm font-medium border ${
              state.planDays === days
                ? 'bg-olive-600 text-white border-olive-600'
                : 'bg-white text-olive-800 border-olive-200'
            }`}
          >
            {days} days
          </button>
        ))}
      </div>

      {Object.entries(grouped).map(([date, entries]) => (
        <section key={date} className="space-y-2">
          <h2 className="text-sm font-medium text-ink/80">{formatDateLabel(date)}</h2>
          {entries.map((entry) => {
            const recipe = recipeById(entry.recipeId);
            if (!recipe) return null;
            return (
              <MealCard
                key={entry.id}
                slot={entry.slot}
                title={recipe.title}
                description={recipe.description}
                score={recipe.score}
                prepMinutes={recipe.prepMinutes + recipe.cookMinutes}
                tags={recipe.tags}
              />
            );
          })}
        </section>
      ))}

      <div className="pt-2 space-y-3">
        <Link href="/plan/grocery" className="btn-primary w-full">
          Build grocery list
        </Link>
        <Link href="/plan/prep" className="btn-secondary w-full">
          Plan a prep session
        </Link>
      </div>
    </div>
  );
}
