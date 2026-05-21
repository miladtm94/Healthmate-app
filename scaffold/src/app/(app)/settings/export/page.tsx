'use client';

import { useHealthmateStore } from '@/lib/localData';

export default function ExportPage() {
  const { actions } = useHealthmateStore();
  const json = actions.exportJson();

  return (
    <div className="px-5 pt-6 space-y-6">
      <header>
        <p className="text-sm text-olive-700">Export</p>
        <h1 className="h-display text-3xl">Your local data</h1>
      </header>

      <p className="text-sm text-ink/75">
        This is everything Healthmate has stored in this browser.
      </p>
      <pre className="card p-4 overflow-auto text-xs max-h-[60dvh] whitespace-pre-wrap">{json}</pre>
    </div>
  );
}
