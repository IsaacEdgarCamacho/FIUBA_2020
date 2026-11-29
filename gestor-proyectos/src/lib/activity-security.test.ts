import { describe, expect, it } from 'vitest'
import migrationSql from '../../supabase/migrations/20261129084240_initial_schema.sql?raw'
import grantsSql from '../../supabase/migrations/20261129104000_grant_authenticated_data_access.sql?raw'
import rlsHardeningSql from '../../supabase/migrations/20261129120000_harden_owner_rls.sql?raw'
import ownerIntegritySql from '../../supabase/migrations/20261129141113_harden_owner_integrity.sql?raw'

describe('activity_logs integrity migration', () => {
  it('uses composite owner-project and owner-task foreign keys', () => {
    expect(migrationSql).toContain(
      'foreign key (project_id, owner_id) references public.projects(id, owner_id)',
    )
    expect(migrationSql).toContain(
      'foreign key (task_id, owner_id) references public.tasks(id, owner_id) on delete set null (task_id)',
    )
  })

  it('creates unique composite owner keys for projects and tasks', () => {
    expect(migrationSql).toContain('unique (id, owner_id)')
  })

  it('validates task and project associations in a database trigger', () => {
    expect(migrationSql).toContain('create or replace function public.validate_activity_associations()')
    expect(migrationSql).toContain('El proyecto debe pertenecer al mismo usuario')
    expect(migrationSql).toContain('La tarea debe pertenecer al mismo usuario y proyecto')
  })

  it('preserves RLS policies for all activity operations', () => {
    expect(migrationSql).toContain('alter table public.activity_logs enable row level security')
    expect(migrationSql).toContain('create policy "activity_owner_select"')
    expect(migrationSql).toContain('create policy "activity_owner_insert"')
    expect(migrationSql).toContain('create policy "activity_owner_update"')
    expect(migrationSql).toContain('create policy "activity_owner_delete"')
  })

  it('grants table privileges to authenticated users while revoking public access', () => {
    expect(migrationSql).toContain(
      'revoke all privileges on table public.projects, public.tasks, public.activity_logs',
    )
    expect(migrationSql).toContain('from public, anon')
    expect(migrationSql).toContain('grant usage on schema public to authenticated')
    expect(migrationSql).toContain('to authenticated')
    expect(grantsSql).toContain('from public, anon')
    expect(grantsSql).toContain('to authenticated')
  })

  it('forces RLS and replaces every existing policy on the protected tables', () => {
    expect(rlsHardeningSql).toContain('alter table public.projects force row level security')
    expect(rlsHardeningSql).toContain('alter table public.tasks force row level security')
    expect(rlsHardeningSql).toContain('alter table public.activity_logs force row level security')
    expect(rlsHardeningSql).toContain('from pg_policies')
    expect(rlsHardeningSql).toContain(
      "tablename in ('projects', 'tasks', 'activity_logs')",
    )
    expect(rlsHardeningSql).toContain('using (owner_id = auth.uid())')
    expect(rlsHardeningSql).toContain('with check (owner_id = auth.uid())')
    expect(rlsHardeningSql).toContain('from public, anon')
  })

  it('validates the composite task-owner foreign key before dropping the simple foreign key', () => {
    const addConstraintIndex = ownerIntegritySql.indexOf(
      'add constraint tasks_project_owner_fkey',
    )
    const validateConstraintIndex = ownerIntegritySql.indexOf(
      'validate constraint tasks_project_owner_fkey',
    )
    const dropConstraintIndex = ownerIntegritySql.indexOf(
      'drop constraint tasks_project_id_fkey',
    )

    expect(addConstraintIndex).toBeGreaterThan(-1)
    expect(ownerIntegritySql).toContain('foreign key (project_id, owner_id)')
    expect(ownerIntegritySql).toContain('not valid;')
    expect(validateConstraintIndex).toBeGreaterThan(addConstraintIndex)
    expect(dropConstraintIndex).toBeGreaterThan(validateConstraintIndex)
  })

  it('alters the existing owner policies without dropping or recreating them', () => {
    expect(ownerIntegritySql.match(/alter policy .* to authenticated;/g)).toHaveLength(12)
    expect(ownerIntegritySql).not.toMatch(/drop\s+policy|create\s+policy/i)
  })

  it('hardens both definer trigger functions without granting direct execution', () => {
    expect(ownerIntegritySql.match(/set search_path = '';/g)).toHaveLength(2)
    expect(ownerIntegritySql.match(/revoke execute on function/g)).toHaveLength(2)
    expect(ownerIntegritySql).toContain('from public, anon, authenticated')
  })
})
