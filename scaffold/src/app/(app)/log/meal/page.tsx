'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PlateChecker } from '@/components/PlateChecker';
import { ScoreBreakdown } from '@/components/ScoreBreakdown';
import { RECIPES, recipeItems, useHealthmateStore } from '@/lib/localData';
import { checkPlate } from '@/lib/scoring/plateChecker';
import { scoreMeal } from '@/lib/scoring/mealScore';

export default function MealLogPage() {
  const router = useRouter();
  const { state, actions } = useHealthmateStore();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [recipeId, setRecipeId] = useState(String(RECIPES[0]?.id ?? 1));
  const recipe = RECIPES.find((item) => item.id === Number(recipeId)) ?? RECIPES[0]!;
  const items = useMemo(() => recipeItems(recipe), [recipe]);
  const score = scoreMeal(items, {
    allergies: state.profile.allergies,
    dislikes: state.profile.dislikes,
  });
  const plate = checkPlate(items);

  return (
    <div className="px-5 pt-6 space-y-6">
      <header>
        <p className="text-sm text-olive-700">Log meal</p>
        <h1 className="h-display text-3xl">Save a meal</h1>
      </header>

      <form
        className="card p-4 space-y-4"
        onSubmit={(event) => {
          event.preventDefault();
          actions.addMeal({ date, name: recipe.title, items, score: score.score });
          router.push('/home');
        }}
      >
        <label className="block text-sm font-medium">
          Date
          <input className="mt-1 w-full p-3 rounded-xl border border-olive-200" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </label>
        <label className="block text-sm font-medium">
          Meal
          <select className="mt-1 w-full p-3 rounded-xl border border-olive-200 bg-white" value={recipeId} onChange={(event) => setRecipeId(event.target.value)}>
            {RECIPES.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
          </select>
        </label>
        <button className="btn-primary w-full" type="submit">Save meal</button>
      </form>

      <ScoreBreakdown score={score.score} components={score.deltas} />
      <PlateChecker result={plate} />
    </div>
  );
}
