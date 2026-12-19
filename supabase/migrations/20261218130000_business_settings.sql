create table if not exists public.business_settings (
  id text primary key default 'site',
  phone_primary text not null,
  phone_secondary text not null,
  email text not null,
  whatsapp text not null,
  address text not null,
  office_hours text not null,
  focus_areas jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid
);

alter table public.business_settings enable row level security;
