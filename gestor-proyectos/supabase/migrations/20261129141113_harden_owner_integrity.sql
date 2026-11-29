begin;

do $$
begin
  if not exists (
    select 1
    from pg_constraint c
    where c.conrelid = 'public.tasks'::regclass
      and c.conname = 'tasks_project_id_fkey'
      and c.contype = 'f'
      and c.confrelid = 'public.projects'::regclass
      and c.conkey = array[(
        select a.attnum
        from pg_attribute a
        where a.attrelid = 'public.tasks'::regclass
          and a.attname = 'project_id'
          and not a.attisdropped
      )]::smallint[]
      and c.confkey = array[(
        select a.attnum
        from pg_attribute a
        where a.attrelid = 'public.projects'::regclass
          and a.attname = 'id'
          and not a.attisdropped
      )]::smallint[]
      and c.confdeltype = 'c'
  ) then
    raise exception 'Expected simple FK public.tasks.tasks_project_id_fkey was not found; no changes were applied';
  end if;

  if exists (
    select 1
    from pg_constraint c
    where c.conrelid = 'public.tasks'::regclass
      and c.conname = 'tasks_project_owner_fkey'
  ) then
    raise exception 'Constraint public.tasks.tasks_project_owner_fkey already exists; inspect the schema before applying this migration';
  end if;

  if not exists (
    select 1
    from pg_constraint c
    where c.conrelid = 'public.projects'::regclass
      and c.conname = 'projects_id_owner_id_key'
      and c.contype = 'u'
      and c.conkey = array[
        (
          select a.attnum from pg_attribute a
          where a.attrelid = 'public.projects'::regclass
            and a.attname = 'id'
            and not a.attisdropped
        ),
        (
          select a.attnum from pg_attribute a
          where a.attrelid = 'public.projects'::regclass
            and a.attname = 'owner_id'
            and not a.attisdropped
        )
      ]::smallint[]
  ) then
    raise exception 'Expected unique constraint public.projects.projects_id_owner_id_key was not found; no changes were applied';
  end if;

  if (
    select count(*)
    from pg_policies
    where schemaname = 'public'
      and tablename in ('projects', 'tasks', 'activity_logs')
  ) <> 12 then
    raise exception 'Expected exactly 12 policies on projects, tasks and activity_logs; inspect the policies before applying this migration';
  end if;

  if exists (
    select 1
    from (
      values
        ('projects', 'projects_owner_select', 'SELECT'),
        ('projects', 'projects_owner_insert', 'INSERT'),
        ('projects', 'projects_owner_update', 'UPDATE'),
        ('projects', 'projects_owner_delete', 'DELETE'),
        ('tasks', 'tasks_owner_select', 'SELECT'),
        ('tasks', 'tasks_owner_insert', 'INSERT'),
        ('tasks', 'tasks_owner_update', 'UPDATE'),
        ('tasks', 'tasks_owner_delete', 'DELETE'),
        ('activity_logs', 'activity_owner_select', 'SELECT'),
        ('activity_logs', 'activity_owner_insert', 'INSERT'),
        ('activity_logs', 'activity_owner_update', 'UPDATE'),
        ('activity_logs', 'activity_owner_delete', 'DELETE')
    ) as expected(tablename, policyname, command)
    left join pg_policies p
      on p.schemaname = 'public'
      and p.tablename = expected.tablename
      and p.policyname = expected.policyname
    where p.policyname is null
      or p.cmd <> expected.command
  ) then
    raise exception 'The expected owner-policy names or commands do not match; no changes were applied';
  end if;

  if exists (
    select 1
    from pg_policies p
    where p.schemaname = 'public'
      and p.tablename in ('projects', 'tasks', 'activity_logs')
      and p.roles <> array['public']::name[]
  ) then
    raise exception 'Expected all 12 owner policies to target public before migration; no changes were applied';
  end if;

  if exists (
    select 1
    from (
      values
        ('projects', 'projects_owner_select', 'SELECT'),
        ('projects', 'projects_owner_insert', 'INSERT'),
        ('projects', 'projects_owner_update', 'UPDATE'),
        ('projects', 'projects_owner_delete', 'DELETE'),
        ('tasks', 'tasks_owner_select', 'SELECT'),
        ('tasks', 'tasks_owner_insert', 'INSERT'),
        ('tasks', 'tasks_owner_update', 'UPDATE'),
        ('tasks', 'tasks_owner_delete', 'DELETE'),
        ('activity_logs', 'activity_owner_select', 'SELECT'),
        ('activity_logs', 'activity_owner_insert', 'INSERT'),
        ('activity_logs', 'activity_owner_update', 'UPDATE'),
        ('activity_logs', 'activity_owner_delete', 'DELETE')
    ) as expected(tablename, policyname, command)
    join pg_policies p
      on p.schemaname = 'public'
      and p.tablename = expected.tablename
      and p.policyname = expected.policyname
    where (
      expected.command in ('SELECT', 'UPDATE', 'DELETE')
      and (
        position('owner_id' in coalesce(p.qual, '')) = 0
        or position('auth.uid()' in coalesce(p.qual, '')) = 0
      )
    ) or (
      expected.command in ('INSERT', 'UPDATE')
      and (
        position('owner_id' in coalesce(p.with_check, '')) = 0
        or position('auth.uid()' in coalesce(p.with_check, '')) = 0
      )
    )
  ) then
    raise exception 'An owner policy does not contain the expected owner_id/auth.uid() check; no changes were applied';
  end if;

  if (
    select count(*)
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in ('task_owner_matches_project', 'validate_activity_associations')
      and p.pronargs = 0
      and p.prosecdef
      and pg_get_userbyid(p.proowner) = 'postgres'
      and p.proconfig @> array['search_path=public']::text[]
  ) <> 2 then
    raise exception 'Expected both SECURITY DEFINER trigger functions owned by postgres with search_path=public; inspect them before applying this migration';
  end if;
end;
$$;

alter table public.tasks
  add constraint tasks_project_owner_fkey
  foreign key (project_id, owner_id)
  references public.projects (id, owner_id)
  on delete cascade
  not valid;

alter table public.tasks
  validate constraint tasks_project_owner_fkey;

alter table public.tasks
  drop constraint tasks_project_id_fkey;

alter policy "projects_owner_select" on public.projects to authenticated;
alter policy "projects_owner_insert" on public.projects to authenticated;
alter policy "projects_owner_update" on public.projects to authenticated;
alter policy "projects_owner_delete" on public.projects to authenticated;

alter policy "tasks_owner_select" on public.tasks to authenticated;
alter policy "tasks_owner_insert" on public.tasks to authenticated;
alter policy "tasks_owner_update" on public.tasks to authenticated;
alter policy "tasks_owner_delete" on public.tasks to authenticated;

alter policy "activity_owner_select" on public.activity_logs to authenticated;
alter policy "activity_owner_insert" on public.activity_logs to authenticated;
alter policy "activity_owner_update" on public.activity_logs to authenticated;
alter policy "activity_owner_delete" on public.activity_logs to authenticated;

alter function public.task_owner_matches_project()
  set search_path = '';
alter function public.validate_activity_associations()
  set search_path = '';

revoke execute on function public.task_owner_matches_project()
  from public, anon, authenticated;
revoke execute on function public.validate_activity_associations()
  from public, anon, authenticated;

commit;
