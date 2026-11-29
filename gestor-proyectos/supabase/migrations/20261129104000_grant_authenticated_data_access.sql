revoke all privileges on table public.projects, public.tasks, public.activity_logs
from public, anon;

grant usage on schema public to authenticated;
grant select, insert, update, delete
on table public.projects, public.tasks, public.activity_logs
to authenticated;
