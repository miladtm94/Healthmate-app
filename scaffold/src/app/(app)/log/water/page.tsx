'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useHealthmateStore } from '@/lib/localData';

export default function WaterLogPage() {
  const router = useRouter();
  const { state, actions } = useHealthmateStore();
  const today = new Date().toISOString().slice(0, 10);
  const existing = state.water.find((item) => item.date === today)?.cups ?? 0;
  const [cups, setCups] = useState(existing);

  return (
    <div className="px-5 pt-6 space-y-6">
      <header>
        <p className="text-sm text-olive-700">Log water</p>
        <h1 className="h-display text-3xl">Optional hydration note</h1>
      </header>

      <div className="card p-5 space-y-4">
        <div className="flex items-center justify-center gap-4">
          <button className="btn-secondary !px-4" onClick={() => setCups(Math.max(0, cups - 1))} type="button">-</button>
          <div className="text-center min-w-24">
            <p className="h-display text-5xl">{cups}</p>
            <p className="text-xs text-muted">cups today</p>
          </div>
          <button className="btn-secondary !px-4" onClick={() => setCups(cups + 1)} type="button">+</button>
        </div>
        <button
          className="btn-primary w-full"
          onClick={() => {
            actions.setWater(today, cups);
            router.push('/home');
          }}
        >
          Save water
        </button>
      </div>
    </div>
  );
}
