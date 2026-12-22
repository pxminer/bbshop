create table if not exists public.bookings(
 id bigint generated always as identity primary key,
 created_at timestamptz not null default now(),
 name text not null, phone text not null, master text not null,
 date date not null, time text not null,
 services text[] not null, total int not null, lang text);
alter table public.bookings enable row level security;
