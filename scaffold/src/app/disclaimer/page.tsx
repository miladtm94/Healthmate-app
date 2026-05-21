import Link from 'next/link';

const DISCLAIMER_VERSION = '2026-05-13.v1';

export default function DisclaimerPage() {
  return (
    <main className="min-h-dvh flex flex-col safe-top safe-bottom px-6">
      <div className="pt-12 pb-6 flex-1">
        <p className="text-sm uppercase tracking-widest text-terracotta mb-3">
          Please read
        </p>
        <h1 className="h-display text-3xl mb-6">A few important things</h1>

        <div className="space-y-4 text-ink/85">
          <p>
            <strong>Healthmate is not a medical device.</strong> It is a
            wellness, education, meal-planning, and tracking tool.
          </p>
          <p>
            It does not diagnose any condition. It cannot interpret your blood
            tests, scans, procedures, or other investigations. It cannot
            prescribe or adjust medications.
          </p>
          <p>
            Suggestions are general and aligned with Australian healthy eating
            and lifestyle guidance. Your situation is unique — please talk to
            your GP, dietitian, diabetes educator, pharmacist, or exercise
            physiologist about a plan that suits you.
          </p>
          <p>
            If you have symptoms that worry you — like yellowing of the
            skin or eyes, severe stomach pain or swelling, vomiting blood,
            black stools, confusion, chest pain, or severe shortness of
            breath — please seek urgent medical care. In Australia, call
            000 in an emergency, or healthdirect on 1800 022 222 for
            non-urgent health advice.
          </p>
          <p>
            We don't show ads. We never sell your data. In this local version,
            you can export or clear your browser data from Settings.
          </p>
        </div>
      </div>

      <div className="pb-10 space-y-3">
        <Link href="/onboarding" className="btn-primary w-full">
          I understand — continue
        </Link>
        <Link href="/" className="btn-ghost w-full">
          Back
        </Link>
        <p className="text-xs text-muted text-center pt-2">
          Disclaimer version {DISCLAIMER_VERSION}
        </p>
      </div>
    </main>
  );
}
