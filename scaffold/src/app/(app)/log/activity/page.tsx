'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useHealthmateStore } from '@/lib/localData';

export default function ActivityLogPage() {
  const router = useRouter();
  const { actions } = useHealthmateStore();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [kind, setKind] = useState('Walk');
  const [minutes, setMinutes] = useState('30');

  return (
    <div className="px-5 pt-6 space-y-6">
      <header>
        <p className="text-sm text-olive-700">Log movement</p>
        <h1 className="h-display text-3xl">Add activity</h1>
      </header>

      <form
        className="card p-4 space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          actions.addActivity({ date, kind, minutes: Number(minutes) || 0 });
          router.push('/home');
        }}
      >
        <label className="block text-sm font-medium">
          Date
          <input className="mt-1 w-full p-3 rounded-xl border border-olive-200" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </label>
        <label className="block text-sm font-medium">
          Activity
          <select className="mt-1 w-full p-3 rounded-xl border border-olive-200 bg-white" value={kind} onChange={(event) => setKind(event.target.value)}>
            {['Walk', 'Strength', 'Swim', 'Cycle', 'Yoga', 'Other'].map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>
        <label className="block text-sm font-medium">
          Minutes
          <input className="mt-1 w-full p-3 rounded-xl border border-olive-200" type="number" min="1" inputMode="numeric" value={minutes} onChange={(event) => setMinutes(event.target.value)} />
        </label>
        <button className="btn-primary w-full" type="submit">Save activity</button>
      </form>
    </div>
  );
}
