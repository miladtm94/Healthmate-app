'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { WeightTrend } from '@/components/WeightTrend';
import { useHealthmateStore, weeklyWeightInsight } from '@/lib/localData';

export default function WeightLogPage() {
  const router = useRouter();
  const { state, actions } = useHealthmateStore();
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(today);
  const [weightKg, setWeightKg] = useState('');
  const weights = state.metrics
    .filter((metric) => typeof metric.weightKg === 'number')
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((metric) => ({ date: metric.date, weightKg: metric.weightKg! }));

  return (
    <div className="px-5 pt-6 space-y-6">
      <header>
        <p className="text-sm text-olive-700">Log weight</p>
        <h1 className="h-display text-3xl">Add a check-in</h1>
      </header>

      <form
        className="card p-4 space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          const value = Number(weightKg);
          if (!value) return;
          actions.addMetric({ date, weightKg: value });
          router.push('/home');
        }}
      >
        <label className="block text-sm font-medium">
          Date
          <input className="mt-1 w-full p-3 rounded-xl border border-olive-200" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </label>
        <label className="block text-sm font-medium">
          Weight (kg)
          <input className="mt-1 w-full p-3 rounded-xl border border-olive-200" type="number" step="0.1" inputMode="decimal" value={weightKg} onChange={(event) => setWeightKg(event.target.value)} />
        </label>
        <button className="btn-primary w-full" type="submit">Save weight</button>
      </form>

      <WeightTrend data={weights} />
      <p className="text-sm text-ink/75">{weeklyWeightInsight(state.metrics)}</p>
    </div>
  );
}
