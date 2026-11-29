create extension if not exists "pgcrypto";

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  description text check (description is null or char_length(description) <= 5000),
  category text not null check (category in ('academic', 'technology', 'business', 'personal')),
  priority text not null check (priority in ('low', 'medium', 'high')),
  status text not null check (status in ('pending', 'active', 'paused', 'completed')),
  start_date date,
  end_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date),
  unique (id, owner_id)
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  description text check (description is null or char_length(description) <= 5000),
  priority text not null check (priority in ('low', 'medium', 'high')),
  status text not null check (status in ('pending', 'in_progress', 'completed')),
  start_date date,
  due_date date,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (due_date is null or start_date is null or due_date >= start_date),
  check ((status = 'completed' and completed_at is not null) or (status != 'completed' and completed_at is null)),
  unique (id, owner_id)
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete cascade,
  task_id uuid,
  event_type text not null,
  description text not null,
  created_at timestamptz not null default now(),
  foreign key (project_id, owner_id) references public.projects(id, owner_id) on delete cascade,
  foreign key (task_id, owner_id) references public.tasks(id, owner_id) on delete set null (task_id)
);

create index if not exists projects_owner_idx on public.projects(owner_id);
create index if not exists projects_status_idx on public.projects(owner_id, status);
create index if not exists tasks_owner_project_idx on public.tasks(owner_id, project_id);
create index if not exists tasks_due_idx on public.tasks(owner_id, due_date);
create index if not exists activity_owner_created_idx on public.activity_logs(owner_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger language plpgsql security invoker as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists projects_updated_at on public.projects;
create trigger projects_updated_at before update on public.projects
for each row execute function public.set_updated_at();

drop trigger if exists tasks_updated_at on public.tasks;
create trigger tasks_updated_at before update on public.tasks
for each row execute function public.set_updated_at();

create or replace function public.task_owner_matches_project()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (
    select 1 from public.projects
    where id = new.project_id and owner_id = new.owner_id
  ) then
    raise exception 'La tarea debe pertenecer al mismo usuario que el proyecto';
  end if;
  if new.status = 'completed' and new.completed_at is null then
    new.completed_at = now();
  elsif new.status != 'completed' then
    new.completed_at = null;
  end if;
  return new;
end;
$$;

drop trigger if exists tasks_owner_match on public.tasks;
create trigger tasks_owner_match before insert or update on public.tasks
for each row execute function public.task_owner_matches_project();

create or replace function public.validate_activity_associations()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.project_id is not null and not exists (
    select 1
    from public.projects
    where id = new.project_id and owner_id = new.owner_id
  ) then
    raise exception 'El proyecto debe pertenecer al mismo usuario que el registro de actividad';
  end if;

  if new.task_id is not null and not exists (
    select 1
    from public.tasks
    where id = new.task_id
      and owner_id = new.owner_id
      and (new.project_id is null or project_id = new.project_id)
  ) then
    raise exception 'La tarea debe pertenecer al mismo usuario y proyecto que el registro de actividad';
  end if;

  return new;
end;
$$;

drop trigger if exists activity_associations_validate on public.activity_logs;
create trigger activity_associations_validate before insert or update on public.activity_logs
for each row execute function public.validate_activity_associations();

alter table public.projects enable row level security;
alter table public.tasks enable row level security;
alter table public.activity_logs enable row level security;
alter table public.projects force row level security;
alter table public.tasks force row level security;
alter table public.activity_logs force row level security;

do $$
declare
  existing_policy record;
begin
  for existing_policy in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('projects', 'tasks', 'activity_logs')
  loop
    execute format(
      'drop policy %I on %I.%I',
      existing_policy.policyname,
      existing_policy.schemaname,
      existing_policy.tablename
    );
  end loop;
end;
$$;

create policy "projects_owner_select" on public.projects for select
using (owner_id = auth.uid());
create policy "projects_owner_insert" on public.projects for insert
with check (owner_id = auth.uid());
create policy "projects_owner_update" on public.projects for update
using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "projects_owner_delete" on public.projects for delete
using (owner_id = auth.uid());

create policy "tasks_owner_select" on public.tasks for select
using (owner_id = auth.uid());
create policy "tasks_owner_insert" on public.tasks for insert
with check (owner_id = auth.uid());
create policy "tasks_owner_update" on public.tasks for update
using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "tasks_owner_delete" on public.tasks for delete
using (owner_id = auth.uid());

create policy "activity_owner_select" on public.activity_logs for select
using (owner_id = auth.uid());
create policy "activity_owner_insert" on public.activity_logs for insert
with check (owner_id = auth.uid());
create policy "activity_owner_update" on public.activity_logs for update
using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy "activity_owner_delete" on public.activity_logs for delete
using (owner_id = auth.uid());

revoke all privileges on table public.projects, public.tasks, public.activity_logs
from public, anon;

grant usage on schema public to authenticated;
grant select, insert, update, delete
on table public.projects, public.tasks, public.activity_logs
to authenticated;
