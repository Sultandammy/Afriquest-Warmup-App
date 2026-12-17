-- AfriQuest AI to-do app: Supabase tables, security rules and a count view.
-- How to run: Supabase dashboard > SQL Editor > New query > paste this whole file > Run.
-- Safe to run more than once.
--
-- Notes
--  * Users live in Supabase Auth (auth.users). We do NOT create our own users table.
--  * Column names are snake_case (is_completed) so no quoting is needed in SQL.
--    In the app code the field is read as is_completed (isCompleted in our chat).
--  * user_id defaults to the logged-in user, so the app does not need to send it.
--  * Deleting a list deletes its items. Deleting a user deletes their data.

-- 1. Tables ------------------------------------------------------------------

create table if not exists public.lists (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name        varchar(100) not null check (length(btrim(name)) > 0),
  description varchar(250),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz
);

create table if not exists public.items (
  id           uuid primary key default gen_random_uuid(),
  list_id      uuid not null references public.lists(id) on delete cascade,
  user_id      uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name         varchar(250) not null check (length(btrim(name)) > 0),
  description  varchar(250),
  is_completed boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz
);

create index if not exists lists_user_id_idx on public.lists(user_id);
create index if not exists items_list_id_idx on public.items(list_id);
create index if not exists items_user_id_idx on public.items(user_id);

-- 2. Keep updated_at current -------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists lists_set_updated_at on public.lists;
create trigger lists_set_updated_at
  before update on public.lists
  for each row execute function public.set_updated_at();

drop trigger if exists items_set_updated_at on public.items;
create trigger items_set_updated_at
  before update on public.items
  for each row execute function public.set_updated_at();

-- 3. Row Level Security: a user can only touch their own rows ----------------

alter table public.lists enable row level security;
alter table public.items enable row level security;

drop policy if exists "lists_owner_all" on public.lists;
create policy "lists_owner_all" on public.lists
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Items: must belong to the user AND sit inside one of the user's own lists.
drop policy if exists "items_owner_all" on public.items;
create policy "items_owner_all" on public.items
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1 from public.lists l
      where l.id = list_id and l.user_id = (select auth.uid())
    )
  );

-- 4. Permissions: signed-out visitors (anon) get nothing ----------------------

grant select, insert, update, delete on public.lists to authenticated;
grant select, insert, update, delete on public.items to authenticated;
revoke all on public.lists from anon;
revoke all on public.items from anon;

-- 5. View: each list with its item totals and OPEN count ---------------------
-- security_invoker makes the view obey the same RLS rules as the tables.

create or replace view public.lists_with_counts
with (security_invoker = true) as
select
  l.id,
  l.user_id,
  l.name,
  l.description,
  l.created_at,
  l.updated_at,
  count(i.id)::int as items_count,
  (count(i.id) filter (where i.is_completed = false))::int as open_count
from public.lists l
left join public.items i on i.list_id = l.id
group by l.id;

grant select on public.lists_with_counts to authenticated;
revoke all on public.lists_with_counts from anon;

-- 6. OPTIONAL test data for the judges' test account -------------------------
-- Step 1: sign up the test account in the app.
-- Step 2: replace REPLACE_WITH_TEST_EMAIL below, remove the leading "-- " from
--         every line of this block, and run it once.
--
-- do $$
-- declare uid uuid; l1 uuid; l2 uuid;
-- begin
--   select id into uid from auth.users where email = 'REPLACE_WITH_TEST_EMAIL';
--   if uid is null then raise exception 'Sign up the test account first'; end if;
--
--   insert into public.lists (user_id, name) values (uid, 'Groceries') returning id into l1;
--   insert into public.items (list_id, user_id, name, is_completed) values
--     (l1, uid, 'Rice', true),
--     (l1, uid, 'Tomatoes', false),
--     (l1, uid, 'Bread', false),
--     (l1, uid, 'Eggs', true);
--
--   insert into public.lists (user_id, name) values (uid, 'Work') returning id into l2;
--   insert into public.items (list_id, user_id, name, is_completed) values
--     (l2, uid, 'Send weekly report', false),
--     (l2, uid, 'Book team meeting', true),
--     (l2, uid, 'Review pull requests', false);
-- end $$;
