'use client';

import { useState } from 'react';

interface HabitTileProps {
  label: string;
  /** Short hint shown below the label */
  hint?: string;
  /** Streak count or "n/m" string */
  status?: string;
  initialChecked?: boolean;
  onToggle?: (checked: boolean) => void;
}

export function HabitTile({ label, hint, status, initialChecked = false, onToggle }: HabitTileProps) {
  const [checked, setChecked] = useState(initialChecked);
  return (
    <button
      onClick={() => {
        const next = !checked;
        setChecked(next);
        onToggle?.(next);
      }}
      className={`card p-4 text-left flex flex-col gap-1 active:scale-[0.99] transition ${
        checked ? 'ring-2 ring-olive-600' : ''
      }`}
    >
      <div className="flex justify-between items-start">
        <span className="font-medium">{label}</span>
        <span
          className={`w-6 h-6 rounded-full border flex items-center justify-center ${
            checked ? 'bg-olive-600 border-olive-600 text-white' : 'border-olive-300'
          }`}
        >
          {checked ? '✓' : ''}
        </span>
      </div>
      {hint && <span className="text-xs text-muted">{hint}</span>}
      {status && <span className="text-xs text-olive-700 mt-1">{status}</span>}
    </button>
  );
}
