'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useHealthmateStore } from '@/lib/localData';

/**
 * 5-step onboarding. Persistence to user_profiles is stubbed —
 * production wiring posts to a server action that writes via the
 * authenticated supabase server client.
 */
type Step = 1 | 2 | 3 | 4 | 5;

interface ProfileDraft {
  displayName: string;
  ageRange: string;
  sex: string;
  heightCm: number | '';
  dietPattern: string;
  allergies: string[];
  intolerances: string[];
  dislikes: string[];
  cookingSkill: number;
  budgetTier: number;
  mealsOutPerWeek: number;
  householdSize: number;
  flags: {
    t2dm: boolean;
    ckd: boolean;
    pregnant: boolean;
    breastfeeding: boolean;
    edHistory: boolean;
  };
}

const empty: ProfileDraft = {
  displayName: '',
  ageRange: '30-39',
  sex: 'prefer_not_say',
  heightCm: '',
  dietPattern: 'mediterranean',
  allergies: [],
  intolerances: [],
  dislikes: [],
  cookingSkill: 3,
  budgetTier: 2,
  mealsOutPerWeek: 1,
  householdSize: 1,
  flags: {
    t2dm: false,
    ckd: false,
    pregnant: false,
    breastfeeding: false,
    edHistory: false,
  },
};

export default function OnboardingPage() {
  const router = useRouter();
  const { actions } = useHealthmateStore();
  const [step, setStep] = useState<Step>(1);
  const [draft, setDraft] = useState<ProfileDraft>(empty);
  const [saving, setSaving] = useState(false);

  function next() {
    if (step < 5) setStep((step + 1) as Step);
  }
  function back() {
    if (step > 1) setStep((step - 1) as Step);
  }

  async function finish() {
    setSaving(true);
    actions.setProfile({ ...draft, onboarded: true });
    router.push('/home');
  }

  return (
    <main className="min-h-dvh flex flex-col safe-top safe-bottom px-6">
      <div className="pt-10 pb-2">
        <p className="text-xs uppercase tracking-widest text-olive-700">
          Step {step} of 5
        </p>
        <div className="flex gap-1 mt-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <div
              key={n}
              className={`h-1 flex-1 rounded-full ${
                n <= step ? 'bg-olive-600' : 'bg-olive-100'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="flex-1 py-6">
        {step === 1 && <StepBasics draft={draft} set={setDraft} />}
        {step === 2 && <StepBody draft={draft} set={setDraft} />}
        {step === 3 && <StepDiet draft={draft} set={setDraft} />}
        {step === 4 && <StepLifestyle draft={draft} set={setDraft} />}
        {step === 5 && <StepFlags draft={draft} set={setDraft} />}
      </div>

      <div className="pb-10 flex gap-3">
        {step > 1 && (
          <button onClick={back} className="btn-secondary flex-1">
            Back
          </button>
        )}
        {step < 5 ? (
          <button onClick={next} className="btn-primary flex-1">
            Next
          </button>
        ) : (
          <button onClick={finish} className="btn-primary flex-1" disabled={saving}>
            {saving ? 'Saving…' : 'Finish setup'}
          </button>
        )}
      </div>
    </main>
  );
}

// ----------------------------------------------------------------------
// Steps
// ----------------------------------------------------------------------

function StepBasics({ draft, set }: { draft: ProfileDraft; set: (d: ProfileDraft) => void }) {
  return (
    <section>
      <h1 className="h-display text-2xl mb-2">What can we call you?</h1>
      <p className="text-ink/70 mb-6">Use any name — even a nickname.</p>
      <label className="block text-sm font-medium mb-1">Display name</label>
      <input
        className="w-full p-3 rounded-xl border border-olive-200 bg-white"
        placeholder="e.g. Ravi"
        value={draft.displayName}
        onChange={(e) => set({ ...draft, displayName: e.target.value })}
      />

      <label className="block text-sm font-medium mt-6 mb-1">Age range</label>
      <select
        className="w-full p-3 rounded-xl border border-olive-200 bg-white"
        value={draft.ageRange}
        onChange={(e) => set({ ...draft, ageRange: e.target.value })}
      >
        {['18-29', '30-39', '40-49', '50-59', '60-69', '70+'].map((r) => (
          <option key={r}>{r}</option>
        ))}
      </select>

      <label className="block text-sm font-medium mt-6 mb-1">Sex (optional)</label>
      <select
        className="w-full p-3 rounded-xl border border-olive-200 bg-white"
        value={draft.sex}
        onChange={(e) => set({ ...draft, sex: e.target.value })}
      >
        <option value="female">Female</option>
        <option value="male">Male</option>
        <option value="intersex">Intersex</option>
        <option value="prefer_not_say">Prefer not to say</option>
      </select>
    </section>
  );
}

function StepBody({ draft, set }: { draft: ProfileDraft; set: (d: ProfileDraft) => void }) {
  return (
    <section>
      <h1 className="h-display text-2xl mb-2">A couple of measurements</h1>
      <p className="text-ink/70 mb-6">
        We use these to personalise plans. You can log weight and waist later
        — they're not asked here.
      </p>
      <label className="block text-sm font-medium mb-1">Height (cm)</label>
      <input
        type="number"
        inputMode="numeric"
        className="w-full p-3 rounded-xl border border-olive-200 bg-white"
        value={draft.heightCm}
        onChange={(e) =>
          set({ ...draft, heightCm: e.target.value === '' ? '' : Number(e.target.value) })
        }
      />
      <p className="text-xs text-muted mt-2">
        We never display BMI judgements. Healthy weight ranges differ between
        people — your doctor or dietitian is the right person to set a goal.
      </p>
    </section>
  );
}

function StepDiet({ draft, set }: { draft: ProfileDraft; set: (d: ProfileDraft) => void }) {
  const patterns = [
    { v: 'mediterranean', l: 'Mediterranean-style' },
    { v: 'flexitarian', l: 'Flexitarian (mostly plant, some meat/fish)' },
    { v: 'vegetarian', l: 'Vegetarian' },
    { v: 'vegan', l: 'Vegan' },
    { v: 'halal', l: 'Halal' },
    { v: 'kosher', l: 'Kosher' },
    { v: 'other', l: 'Something else' },
  ];
  return (
    <section>
      <h1 className="h-display text-2xl mb-2">How do you eat?</h1>
      <p className="text-ink/70 mb-6">We'll plan meals around what works for you.</p>
      <div className="space-y-2">
        {patterns.map((p) => (
          <button
            key={p.v}
            onClick={() => set({ ...draft, dietPattern: p.v })}
            className={`w-full text-left p-4 rounded-xl border ${
              draft.dietPattern === p.v
                ? 'border-olive-600 bg-olive-50'
                : 'border-olive-200 bg-white'
            }`}
          >
            {p.l}
          </button>
        ))}
      </div>

      <label className="block text-sm font-medium mt-6 mb-1">
        Allergies (comma separated)
      </label>
      <input
        className="w-full p-3 rounded-xl border border-olive-200 bg-white"
        placeholder="e.g. peanut, shellfish"
        value={draft.allergies.join(', ')}
        onChange={(e) =>
          set({
            ...draft,
            allergies: e.target.value
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean),
          })
        }
      />
    </section>
  );
}

function StepLifestyle({ draft, set }: { draft: ProfileDraft; set: (d: ProfileDraft) => void }) {
  return (
    <section>
      <h1 className="h-display text-2xl mb-2">Your kitchen and week</h1>

      <label className="block text-sm font-medium mt-4 mb-1">
        Cooking confidence (1–5)
      </label>
      <input
        type="range"
        min={1}
        max={5}
        value={draft.cookingSkill}
        onChange={(e) => set({ ...draft, cookingSkill: Number(e.target.value) })}
        className="w-full"
      />
      <div className="flex justify-between text-xs text-muted">
        <span>Toast-and-tinned</span>
        <span>Confident cook</span>
      </div>

      <label className="block text-sm font-medium mt-6 mb-1">Budget</label>
      <div className="flex gap-2">
        {[
          { v: 1, l: '$' },
          { v: 2, l: '$$' },
          { v: 3, l: '$$$' },
        ].map((b) => (
          <button
            key={b.v}
            onClick={() => set({ ...draft, budgetTier: b.v })}
            className={`flex-1 p-3 rounded-xl border ${
              draft.budgetTier === b.v
                ? 'border-olive-600 bg-olive-50'
                : 'border-olive-200 bg-white'
            }`}
          >
            {b.l}
          </button>
        ))}
      </div>

      <label className="block text-sm font-medium mt-6 mb-1">
        Meals eaten out per week
      </label>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        max={21}
        className="w-full p-3 rounded-xl border border-olive-200 bg-white"
        value={draft.mealsOutPerWeek}
        onChange={(e) => set({ ...draft, mealsOutPerWeek: Number(e.target.value) })}
      />

      <label className="block text-sm font-medium mt-6 mb-1">Household size</label>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={10}
        className="w-full p-3 rounded-xl border border-olive-200 bg-white"
        value={draft.householdSize}
        onChange={(e) => set({ ...draft, householdSize: Number(e.target.value) })}
      />
    </section>
  );
}

function StepFlags({ draft, set }: { draft: ProfileDraft; set: (d: ProfileDraft) => void }) {
  type FlagKey = keyof ProfileDraft['flags'];
  const toggle = (k: FlagKey) =>
    set({ ...draft, flags: { ...draft.flags, [k]: !draft.flags[k] } });

  return (
    <section>
      <h1 className="h-display text-2xl mb-2">A few quick checks</h1>
      <p className="text-ink/70 mb-6">
        These help us avoid suggesting anything that isn't right for you. Your
        answers stay private.
      </p>

      <div className="space-y-2">
        <Toggle
          label="Type 2 diabetes"
          value={draft.flags.t2dm}
          onChange={() => toggle('t2dm')}
        />
        <Toggle
          label="Chronic kidney disease"
          value={draft.flags.ckd}
          onChange={() => toggle('ckd')}
        />
        <Toggle
          label="Currently pregnant"
          value={draft.flags.pregnant}
          onChange={() => toggle('pregnant')}
        />
        <Toggle
          label="Currently breastfeeding"
          value={draft.flags.breastfeeding}
          onChange={() => toggle('breastfeeding')}
        />
        <Toggle
          label="History of disordered eating"
          value={draft.flags.edHistory}
          onChange={() => toggle('edHistory')}
        />
      </div>

      <p className="text-xs text-muted mt-6">
        If any of these apply, we'll avoid calorie counters, weight prompts,
        or strict targets. Please talk to your doctor or dietitian about a
        plan tailored to you.
      </p>
    </section>
  );
}

function Toggle({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: () => void;
}) {
  return (
    <button
      onClick={onChange}
      className={`w-full text-left p-4 rounded-xl border flex justify-between items-center ${
        value ? 'border-olive-600 bg-olive-50' : 'border-olive-200 bg-white'
      }`}
    >
      <span>{label}</span>
      <span
        className={`w-10 h-6 rounded-full relative transition ${
          value ? 'bg-olive-600' : 'bg-olive-200'
        }`}
      >
        <span
          className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition ${
            value ? 'left-[1.125rem]' : 'left-0.5'
          }`}
        />
      </span>
    </button>
  );
}
