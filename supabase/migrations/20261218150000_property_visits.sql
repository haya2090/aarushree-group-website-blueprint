create table if not exists public.property_visits (
  id uuid primary key default gen_random_uuid(),
  property_id text not null,
  property_title text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  user_name text not null default '',
  phone text not null default '',
  requested_date date not null,
  requested_time text not null,
  note text not null default '',
  status text not null default 'Requested'
    check (status in ('Requested', 'Confirmed', 'Reschedule requested', 'Completed', 'Cancelled')),
  created_at timestamptz not null default now()
);

alter table public.property_visits enable row level security;

create policy "Clients can view their own property visits"
on public.property_visits for select
to authenticated
using (auth.uid() = user_id);

create policy "Clients can book their own property visits"
on public.property_visits for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Clients can reschedule their own property visits"
on public.property_visits for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
