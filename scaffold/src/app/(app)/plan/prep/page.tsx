'use client';

import { RECIPES, recipeById, useHealthmateStore } from '@/lib/localData';

export default function PrepPage() {
  const { state } = useHealthmateStore();
  const recipes = state.plan
    .map((entry) => recipeById(entry.recipeId))
    .filter((recipe): recipe is typeof RECIPES[number] => Boolean(recipe));
  const prepMinutes = recipes.reduce((sum, recipe) => sum + recipe.prepMinutes, 0);
  const cookMinutes = recipes.reduce((sum, recipe) => sum + recipe.cookMinutes, 0);
  const steps = [
    'Wash and chop sturdy vegetables for the next three dinners.',
    'Cook a pot of brown rice or basmati and chill portions quickly.',
    'Portion yoghurt, berries, oats, nuts, and seeds for easy breakfasts.',
    'Put fish or chicken on the top shelf of the fridge for the earliest cook day.',
  ];

  return (
    <div className="px-5 pt-6 space-y-6">
      <header>
        <p className="text-sm text-olive-700">Meal prep</p>
        <h1 className="h-display text-3xl">A calm prep session</h1>
      </header>

      <section className="grid grid-cols-2 gap-3">
        <div className="card p-4">
          <p className="text-xs uppercase tracking-widest text-olive-700">Prep</p>
          <p className="h-display text-3xl">{prepMinutes} min</p>
        </div>
        <div className="card p-4">
          <p className="text-xs uppercase tracking-widest text-olive-700">Cooking</p>
          <p className="h-display text-3xl">{cookMinutes} min</p>
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm uppercase tracking-widest text-olive-700">Suggested order</h2>
        {steps.map((step, index) => (
          <div key={step} className="card p-4 flex gap-3">
            <span className="font-medium text-olive-700">{index + 1}</span>
            <span className="text-sm text-ink/80">{step}</span>
          </div>
        ))}
      </section>
    </div>
  );
}
