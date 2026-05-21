'use client';

import { useRouter } from 'next/navigation';
import { useHealthmateStore } from '@/lib/localData';

export default function DeletePage() {
  const router = useRouter();
  const { actions } = useHealthmateStore();

  return (
    <div className="px-5 pt-6 space-y-6">
      <header>
        <p className="text-sm text-olive-700">Delete data</p>
        <h1 className="h-display text-3xl">Clear this browser</h1>
      </header>

      <div className="card p-5 space-y-3">
        <p className="text-sm text-ink/75">
          This app is running locally. Clearing data resets your profile, logs,
          grocery checks, and plan on this device.
        </p>
        <button
          className="btn-primary w-full bg-terracotta"
          onClick={() => {
            actions.reset();
            router.push('/');
          }}
        >
          Reset local data
        </button>
      </div>
    </div>
  );
}
