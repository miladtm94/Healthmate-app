'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useHealthmateStore } from '@/lib/localData';

export default function WaistLogPage() {
  const router = useRouter();
  const { actions } = useHealthmateStore();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [waistCm, setWaistCm] = useState('');

  return (
    <div className="px-5 pt-6 space-y-6">
      <header>
        <p className="text-sm text-olive-700">Log waist</p>
        <h1 className="h-display text-3xl">Add a waist measure</h1>
      </header>

      <form
        className="card p-4 space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          const value = Number(waistCm);
          if (!value) return;
          actions.addMetric({ date, waistCm: value });
          router.push('/home');
        }}
      >
        <label className="block text-sm font-medium">
          Date
          <input className="mt-1 w-full p-3 rounded-xl border border-olive-200" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </label>
        <label className="block text-sm font-medium">
          Waist (cm)
          <input className="mt-1 w-full p-3 rounded-xl border border-olive-200" type="number" step="0.1" inputMode="decimal" value={waistCm} onChange={(event) => setWaistCm(event.target.value)} />
        </label>
        <button className="btn-primary w-full" type="submit">Save waist</button>
      </form>

      <section className="space-y-2">
        <h2 className="text-sm uppercase tracking-widest text-olive-700">Recent waist logs</h2>
        <p className="text-sm text-ink/75">Measure around your navel, relaxed, using the same tape position each time.</p>
      </section>
    </div>
  );
}
