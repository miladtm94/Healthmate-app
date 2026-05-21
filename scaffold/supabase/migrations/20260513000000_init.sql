-- ============================================================================
-- Healthmate — initial schema
-- Region: ap-southeast-2 (Australia)
-- Naming: snake_case, plural tables, singular foreign keys
-- Security model: every user-data table has RLS enabled; policies key off
--   auth.uid() = user_id. Reference tables (foods, recipes, source_references)
--   are readable by all authenticated users but writeable only by service role.
-- ============================================================================

create extension if not exists "pgcrypto";
create extension if not exists "uuid-ossp";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
do $$ begin
  create type sex_enum as enum ('female','male','intersex','prefer_not_say');
exception when duplicate_object then null; end $$;

do $$ begin
  create type diet_pattern as enum (
    'mediterranean','flexitarian','vegetarian','vegan','halal','kosher','other'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type meal_slot as enum ('breakfast','lunch','dinner','snack');
exception when duplicate_object then null; end $$;

do $$ begin
  create type activity_kind as enum (
    'walk','run','cycle','swim','strength','yoga','pilates','sport','other'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type safety_flag_kind as enum (
    'red_flag_symptom','self_harm','eating_disorder_risk','alcohol_dependence',
    'meds_or_labs_question','unsupported_treatment_request','rapid_weight_loss','other'
  );
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- users (mirrors auth.users for joinable user-owned data)
-- ---------------------------------------------------------------------------
create table if not exists public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  created_at timestamptz not null default now(),
  disclaimer_accepted_at timestamptz,
  disclaimer_version text
);
alter table public.users enable row level security;

create policy "users: self read" on public.users
  for select using (auth.uid() = id);
create policy "users: self update" on public.users
  for update using (auth.uid() = id);
create policy "users: self insert" on public.users
  for insert with check (auth.uid() = id);

-- ---------------------------------------------------------------------------
-- user_profiles
-- ---------------------------------------------------------------------------
create table if not exists public.user_profiles (
  user_id uuid primary key references public.users(id) on delete cascade,
  display_name text,
  age_range text,                              -- '18-29','30-39',...
  sex sex_enum,
  height_cm numeric(5,2),
  diet_pattern diet_pattern default 'mediterranean',
  allergies text[] default '{}',
  intolerances text[] default '{}',
  dislikes text[] default '{}',
  cooking_skill smallint check (cooking_skill between 1 and 5),
  budget_tier smallint check (budget_tier between 1 and 3),
  shopping_country text default 'AU',
  meals_out_per_week smallint default 1,
  household_size smallint default 1,
  -- Condition flags affect coach safety + meal generator
  flag_t2dm boolean default false,
  flag_ckd boolean default false,
  flag_pregnant boolean default false,
  flag_breastfeeding boolean default false,
  flag_ed_history boolean default false,
  clinician_set_targets jsonb,                  -- {kcal:1800, protein_g:90, ...}
  updated_at timestamptz not null default now()
);
alter table public.user_profiles enable row level security;
create policy "profiles: self all" on public.user_profiles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- health_metrics — weight, waist, blood pressure (manual entry)
-- ---------------------------------------------------------------------------
create table if not exists public.health_metrics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  recorded_on date not null,
  weight_kg numeric(5,2),
  waist_cm numeric(5,2),
  systolic_bp smallint,
  diastolic_bp smallint,
  note text,
  source text default 'manual',                 -- 'manual'|'healthkit'
  created_at timestamptz not null default now(),
  unique (user_id, recorded_on)
);
alter table public.health_metrics enable row level security;
create policy "metrics: self all" on public.health_metrics
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create index if not exists idx_metrics_user_date on public.health_metrics(user_id, recorded_on desc);

-- ---------------------------------------------------------------------------
-- goals
-- ---------------------------------------------------------------------------
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  kind text not null,                           -- 'weight_loss','waist_reduction','habit','activity'
  target_value numeric,
  target_unit text,
  target_date date,
  weekly_steps_target int,
  weekly_strength_sessions int,
  notes text,
  active boolean default true,
  created_at timestamptz not null default now()
);
alter table public.goals enable row level security;
create policy "goals: self all" on public.goals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- foods — reference, shared
-- ---------------------------------------------------------------------------
create table if not exists public.foods (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  brand text,
  barcode text,
  source text not null,                         -- 'curated','fsanz','usda','off'
  source_id text,
  serving_size_g numeric(7,2),
  serving_size_ml numeric(7,2),
  energy_kj numeric(7,2),
  protein_g numeric(6,2),
  fat_total_g numeric(6,2),
  fat_saturated_g numeric(6,2),
  carbs_g numeric(6,2),
  sugars_added_g numeric(6,2),
  fibre_g numeric(6,2),
  sodium_mg numeric(7,2),
  tags text[] default '{}',                     -- mapped to FoodTag set in code
  is_ultra_processed boolean default false,
  default_aisle text,
  updated_at timestamptz not null default now()
);
alter table public.foods enable row level security;
create policy "foods: read all" on public.foods
  for select using (auth.role() = 'authenticated');
create index if not exists idx_foods_name on public.foods using gin (to_tsvector('english', coalesce(name,'') || ' ' || coalesce(brand,'')));
create index if not exists idx_foods_barcode on public.foods(barcode);

-- ---------------------------------------------------------------------------
-- recipes — reference, shared
-- ---------------------------------------------------------------------------
create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique,
  description text,
  servings smallint default 2,
  prep_minutes smallint,
  cook_minutes smallint,
  meal_slots meal_slot[] default '{}',
  diet_patterns diet_pattern[] default '{}',
  cuisine text,
  skill_min smallint default 1,
  budget_tier smallint default 2,
  tags text[] default '{}',
  ingredients jsonb not null,                   -- [{foodId, name, qty, unit, optional}]
  steps jsonb,
  base_score smallint,                          -- pre-computed health-focused score
  fish_serving boolean default false,
  red_meat_serving boolean default false,
  alcohol boolean default false,
  source_ref text,
  updated_at timestamptz not null default now()
);
alter table public.recipes enable row level security;
create policy "recipes: read all" on public.recipes
  for select using (auth.role() = 'authenticated');

-- ---------------------------------------------------------------------------
-- meal_plans + entries
-- ---------------------------------------------------------------------------
create table if not exists public.meal_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  starts_on date not null,
  days smallint not null check (days in (3,5,7)),
  notes text,
  generated_by text default 'manual',           -- 'manual'|'auto'
  created_at timestamptz not null default now()
);
alter table public.meal_plans enable row level security;
create policy "plans: self all" on public.meal_plans
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.meal_plan_entries (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.meal_plans(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  day_index smallint not null check (day_index >= 0),
  slot meal_slot not null,
  recipe_id uuid references public.recipes(id),
  custom_name text,
  servings numeric(4,2) default 1,
  notes text
);
alter table public.meal_plan_entries enable row level security;
create policy "plan_entries: self all" on public.meal_plan_entries
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create index if not exists idx_plan_entries_plan on public.meal_plan_entries(plan_id);

-- ---------------------------------------------------------------------------
-- meals (logged) + meal_items
-- ---------------------------------------------------------------------------
create table if not exists public.meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  logged_at timestamptz not null,
  slot meal_slot,
  source_kind text default 'manual',            -- 'manual'|'photo'|'plan'
  photo_path text,
  recipe_id uuid references public.recipes(id),
  score smallint,                               -- computed at log time
  score_breakdown jsonb,                        -- ComponentDelta[] from scoring engine
  notes text,
  created_at timestamptz not null default now()
);
alter table public.meals enable row level security;
create policy "meals: self all" on public.meals
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create index if not exists idx_meals_user_date on public.meals(user_id, logged_at desc);

create table if not exists public.meal_items (
  id uuid primary key default gen_random_uuid(),
  meal_id uuid not null references public.meals(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  food_id uuid references public.foods(id),
  custom_name text,
  qty numeric(7,2),
  unit text,
  tags text[] default '{}'
);
alter table public.meal_items enable row level security;
create policy "meal_items: self all" on public.meal_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- grocery_lists + items
-- ---------------------------------------------------------------------------
create table if not exists public.grocery_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  plan_id uuid references public.meal_plans(id) on delete set null,
  starts_on date,
  status text default 'active',                 -- 'active'|'shopped'|'archived'
  created_at timestamptz not null default now()
);
alter table public.grocery_lists enable row level security;
create policy "grocery_lists: self all" on public.grocery_lists
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.grocery_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.grocery_lists(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  food_id uuid references public.foods(id),
  name text not null,
  qty numeric(8,2),
  unit text,
  aisle text,
  checked boolean default false,
  from_pantry_deduction boolean default false,
  notes text
);
alter table public.grocery_items enable row level security;
create policy "grocery_items: self all" on public.grocery_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- pantry_items — what user already has
-- ---------------------------------------------------------------------------
create table if not exists public.pantry_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  food_id uuid references public.foods(id),
  name text not null,
  qty numeric(8,2),
  unit text,
  expires_on date,
  updated_at timestamptz not null default now()
);
alter table public.pantry_items enable row level security;
create policy "pantry: self all" on public.pantry_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- activity_logs
-- ---------------------------------------------------------------------------
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  occurred_on date not null,
  kind activity_kind not null,
  minutes smallint,
  intensity text,                               -- 'light'|'moderate'|'vigorous'
  steps int,
  note text,
  source text default 'manual',
  created_at timestamptz not null default now()
);
alter table public.activity_logs enable row level security;
create policy "activity: self all" on public.activity_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create index if not exists idx_activity_user_date on public.activity_logs(user_id, occurred_on desc);

-- ---------------------------------------------------------------------------
-- habit_logs — boolean / numeric daily habits
-- ---------------------------------------------------------------------------
create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  logged_on date not null,
  habit_key text not null,                      -- 'fruit_2','veg_5','fish_2wk','water','no_alcohol','no_takeaway'
  value numeric(6,2),
  note text,
  unique (user_id, logged_on, habit_key)
);
alter table public.habit_logs enable row level security;
create policy "habits: self all" on public.habit_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- coach_messages
-- ---------------------------------------------------------------------------
create table if not exists public.coach_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  role text not null,                           -- 'user'|'assistant'|'system'
  content text not null,
  prompt_version text,
  gated boolean default false,
  flagged_reasons text[],
  created_at timestamptz not null default now()
);
alter table public.coach_messages enable row level security;
create policy "coach: self all" on public.coach_messages
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create index if not exists idx_coach_user_time on public.coach_messages(user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- safety_flags — internal audit trail
-- ---------------------------------------------------------------------------
create table if not exists public.safety_flags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  kind safety_flag_kind not null,
  context text,
  message_id uuid references public.coach_messages(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.safety_flags enable row level security;
create policy "flags: self read" on public.safety_flags
  for select using (auth.uid() = user_id);
create policy "flags: self insert" on public.safety_flags
  for insert with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- source_references — citations and version pins
-- ---------------------------------------------------------------------------
create table if not exists public.source_references (
  id uuid primary key default gen_random_uuid(),
  short_code text unique,                       -- 'QLD_NEMO_MAFLD_2024'
  title text not null,
  publisher text,
  year smallint,
  url text,
  notes text
);
alter table public.source_references enable row level security;
create policy "sources: read all" on public.source_references
  for select using (auth.role() = 'authenticated');

-- ---------------------------------------------------------------------------
-- Trigger: ensure public.users row exists when auth.users row is created
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
