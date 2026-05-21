export default function SourcesPage() {
  return (
    <div className="px-5 pt-6 space-y-6">
      <header>
        <p className="text-sm text-olive-700">Sources</p>
        <h1 className="h-display text-3xl">Evidence notes</h1>
      </header>

      <section className="space-y-3">
        <Source title="Mediterranean-style eating">
          Emphasises vegetables, legumes, wholegrains, fruit, nuts, olive oil,
          and fish, with fewer ultra-processed foods and less alcohol.
        </Source>
        <Source title="Fatty liver friendliness">
          The app nudges gradual weight change, fibre-rich carbohydrates, oily
          fish, less saturated fat, and less alcohol. It avoids diagnosis,
          lab interpretation, and calorie prescriptions.
        </Source>
        <Source title="Plate guide">
          The plate checker uses a practical half vegetables, quarter protein,
          quarter wholegrain or starchy carbohydrate pattern.
        </Source>
      </section>

      <p className="text-xs text-muted">
        For personal advice, especially with diabetes, kidney disease,
        pregnancy, medications, or abnormal blood tests, speak with your GP or
        accredited practising dietitian.
      </p>
    </div>
  );
}

function Source({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <article className="card p-4">
      <h2 className="font-medium">{title}</h2>
      <p className="text-sm text-ink/75 mt-1">{children}</p>
    </article>
  );
}
