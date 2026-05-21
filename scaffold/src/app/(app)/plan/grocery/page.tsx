'use client';

import { buildListFromPlan, useHealthmateStore } from '@/lib/localData';

export default function GroceryPage() {
  const { state, actions } = useHealthmateStore();
  const list = buildListFromPlan(state);

  return (
    <div className="px-5 pt-6 space-y-6">
      <header>
        <p className="text-sm text-olive-700">Grocery list</p>
        <h1 className="h-display text-3xl">{list.total} things to buy</h1>
      </header>

      <div className="card p-4 text-sm text-ink/75">
        Pantry deducted {list.pantryDeductions} item{list.pantryDeductions === 1 ? '' : 's'} from this browser's pantry.
      </div>

      {list.sections.map((section) => (
        <section key={section.aisle} className="space-y-2">
          <h2 className="text-sm uppercase tracking-widest text-olive-700">{section.label}</h2>
          {section.items.map((item) => {
            const checked = !!state.grocery.checked[item.name];
            return (
              <button
                key={`${section.aisle}-${item.name}`}
                onClick={() => actions.toggleGroceryItem(item.name)}
                className={`card p-4 w-full flex justify-between gap-4 text-left ${checked ? 'opacity-60' : ''}`}
              >
                <span className={checked ? 'line-through' : ''}>{item.name}</span>
                <span className="text-sm font-medium whitespace-nowrap">{item.qty} {item.unit}</span>
              </button>
            );
          })}
        </section>
      ))}
    </div>
  );
}
