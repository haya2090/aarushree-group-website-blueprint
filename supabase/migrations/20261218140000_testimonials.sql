create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  quote text not null,
  property_title text not null default '',
  rating integer check (rating between 1 and 5),
  approved boolean not null default false,
  created_at timestamptz not null default now(),
  created_by uuid,
  updated_at timestamptz
);

alter table public.testimonials enable row level security;

create policy "Public can read approved testimonials"
on public.testimonials
for select
to anon, authenticated
using (approved = true);
