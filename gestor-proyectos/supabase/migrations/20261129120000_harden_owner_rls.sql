begin;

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

commit;
