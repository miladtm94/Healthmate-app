'use client';

import Link from 'next/link';
import { useHealthmateStore } from '@/lib/localData';

export default function SettingsPage() {
  const { state } = useHealthmateStore();

  return (
    <div className="px-5 pt-6 space-y-6">
      <header>
        <p className="text-sm text-olive-700">Settings</p>
        <h1 className="h-display text-3xl">Your account</h1>
      </header>

      <Section title="Profile">
        <Row label="Display name" value={state.profile.displayName || 'Not set'} />
        <Row label="Diet pattern" value={state.profile.dietPattern} />
        <Row label="Cooking confidence" value={`${state.profile.cookingSkill} of 5`} />
        <Row label="Budget" value={'$'.repeat(state.profile.budgetTier)} />
      </Section>

      <Section title="Privacy">
        <Link href="/settings/export" className="block card p-4">
          <p className="font-medium">Export my data</p>
          <p className="text-xs text-muted">Get a JSON copy of everything you've logged.</p>
        </Link>
        <Link href="/settings/delete" className="block card p-4 mt-2">
          <p className="font-medium text-terracotta">Delete local data</p>
          <p className="text-xs text-muted">Clears this browser's Healthmate data.</p>
        </Link>
      </Section>

      <Section title="About">
        <Row label="App version" value="0.1.0-local" />
        <Row label="Coach mode" value="Local fallback" />
        <Row label="Storage" value="This browser" />
        <Link href="/disclaimer" className="block text-sm text-olive-700 underline mt-2">
          Re-read disclaimer
        </Link>
        <Link href="/about/sources" className="block text-sm text-olive-700 underline mt-1">
          Sources and evidence
        </Link>
      </Section>

      <p className="text-xs text-muted pb-4">
        Healthmate is a wellness and education tool. It does not diagnose disease,
        interpret tests, or replace professional medical care.
      </p>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-sm uppercase tracking-widest text-olive-700 mb-2">{title}</h2>
      {children}
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-4 flex justify-between items-center mb-2 gap-4">
      <span className="text-sm text-ink/85">{label}</span>
      <span className="text-sm font-medium text-right">{value}</span>
    </div>
  );
}
