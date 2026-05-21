'use client';

import { HABITS, useHealthmateStore } from '@/lib/localData';

export default function HabitsLogPage() {
  const { state, actions } = useHealthmateStore();
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="px-5 pt-6 space-y-6">
      <header>
        <p className="text-sm text-olive-700">Today's habits</p>
        <h1 className="h-display text-3xl">Tick off what happened</h1>
      </header>

      <section className="space-y-3">
        {HABITS.map((habit) => {
          const checked = !!state.habits.find((item) => item.date === today && item.key === habit.key)?.done;
          return (
            <button
              key={habit.key}
              onClick={() => actions.toggleHabit(today, habit.key)}
              className={`card p-4 w-full text-left flex justify-between gap-4 ${checked ? 'ring-2 ring-olive-600' : ''}`}
            >
              <span>
                <span className="block font-medium">{habit.label}</span>
                <span className="block text-xs text-muted mt-1">{habit.hint}</span>
              </span>
              <span className={`w-7 h-7 rounded-full border flex items-center justify-center ${checked ? 'bg-olive-600 border-olive-600 text-white' : 'border-olive-300'}`}>
                {checked ? '✓' : ''}
              </span>
            </button>
          );
        })}
      </section>
    </div>
  );
}
