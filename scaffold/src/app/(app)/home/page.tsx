'use client';

import Link from 'next/link';
import { HabitTile } from '@/components/HabitTile';
import { MealCard } from '@/components/MealCard';
import { WeightTrend } from '@/components/WeightTrend';
import { MedicalDisclaimer } from '@/components/MedicalDisclaimer';
import { HABITS, formatDateLabel, recipeById, useHealthmateStore, weeklyWeightInsight } from '@/lib/localData';

export default function HomePage() {
  const { state } = useHealthmateStore();
  const today = new Date().toISOString().slice(0, 10);
  const todaysPlan = state.plan.filter((entry) => entry.date === today);
  const weights = state.metrics
    .filter((metric) => typeof metric.weightKg === 'number')
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((metric) => ({ date: metric.date, weightKg: metric.weightKg! }));
  const todayHabits = HABITS.map((habit) => {
    const logged = state.habits.find((item) => item.date === today && item.key === habit.key);
    return { ...habit, done: !!logged?.done };
  });

  return (
    <div className="px-5 pt-6 space-y-6">
      <header>
        <p className="text-sm text-olive-700">{formatDateLabel(today)}</p>
        <h1 className="h-display text-3xl">
          Good morning{state.profile.displayName ? `, ${state.profile.displayName}` : ''}.
        </h1>
      </header>

      <section className="space-y-3">
        <div className="flex justify-between items-baseline">
          <h2 className="text-sm uppercase tracking-widest text-olive-700">Today's meals</h2>
          <Link href="/plan" className="text-xs text-olive-700 underline">
            Full plan
          </Link>
        </div>
        {todaysPlan.map((entry) => {
          const recipe = recipeById(entry.recipeId);
          if (!recipe) return null;
          return (
            <MealCard
              key={entry.id}
              slot={entry.slot}
              title={recipe.title}
              description={recipe.description}
              score={recipe.score}
              prepMinutes={recipe.prepMinutes}
              tags={recipe.tags}
            />
          );
        })}
      </section>

      <section className="space-y-3">
        <div className="flex justify-between items-baseline">
          <h2 className="text-sm uppercase tracking-widest text-olive-700">Today's habits</h2>
          <Link href="/log/habits" className="text-xs text-olive-700 underline">
            Update
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {todayHabits.map((habit) => (
            <HabitTile
              key={habit.key}
              label={habit.label}
              hint={habit.hint}
              status={habit.done ? 'Done today' : 'Open'}
              initialChecked={habit.done}
            />
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm uppercase tracking-widest text-olive-700">Trend</h2>
        <WeightTrend data={weights} />
        <p className="text-sm text-ink/75">{weeklyWeightInsight(state.metrics)}</p>
      </section>

      <MedicalDisclaimer />
    </div>
  );
}
