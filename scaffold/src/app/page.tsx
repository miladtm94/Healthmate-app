import Link from 'next/link';

/**
 * Landing / gateway page.
 * Production wiring will check auth state and onboarding completion,
 * then redirect to /disclaimer, /onboarding, or /home. For the
 * scaffold we render a static welcome.
 */
export default function RootPage() {
  return (
    <main className="min-h-dvh flex flex-col safe-top safe-bottom">
      <div className="px-6 pt-16 pb-6 flex-1">
        <p className="text-sm uppercase tracking-widest text-olive-700 mb-4">
          Metabolic wellness coach
        </p>
        <h1 className="h-display text-5xl leading-tight text-ink mb-4">
          A gentler way to build healthier routines.
        </h1>
        <p className="text-ink/80 text-lg max-w-md">
          Healthmate helps you plan Mediterranean-style meals, build smart
          grocery lists, and track the habits that matter — without crash
          diets or shame.
        </p>

        <div className="mt-10 card p-5">
          <h2 className="h-display text-xl mb-2">Before we start</h2>
          <p className="text-sm text-ink/75">
            Healthmate is a wellness and education tool. It does not diagnose
            disease, interpret your test results, or replace your doctor or
            dietitian. For medical concerns, please speak with a health
            professional.
          </p>
        </div>
      </div>

      <div className="px-6 pb-10 space-y-3">
        <Link href="/disclaimer" className="btn-primary w-full">
          Get started
        </Link>
        <Link href="/home" className="btn-ghost w-full">
          I've used this before
        </Link>
      </div>
    </main>
  );
}
