-- Protect public checkout and tracking endpoints from repeated automated requests.
create table if not exists public.mh_public_api_rate_limits (
  rate_key text primary key,
  window_started_at timestamptz not null,
  request_count integer not null check (request_count >= 0)
);
alter table public.mh_public_api_rate_limits enable row level security;
revoke all on table public.mh_public_api_rate_limits from public, anon, authenticated;

create or replace function public.consume_mh_public_api_rate_limit(
  p_key text,
  p_limit integer,
  p_window_seconds integer
) returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  current_count integer;
  current_window timestamptz;
begin
  if p_key is null or length(p_key) < 32 or length(p_key) > 64
     or p_limit < 1 or p_limit > 100
     or p_window_seconds < 1 or p_window_seconds > 3600 then
    raise exception 'Invalid rate-limit parameters';
  end if;

  insert into public.mh_public_api_rate_limits(rate_key, window_started_at, request_count)
  values (p_key, now(), 1)
  on conflict (rate_key) do update
    set request_count = case
          when public.mh_public_api_rate_limits.window_started_at <= now() - make_interval(secs => p_window_seconds) then 1
          else public.mh_public_api_rate_limits.request_count + 1
        end,
        window_started_at = case
          when public.mh_public_api_rate_limits.window_started_at <= now() - make_interval(secs => p_window_seconds) then now()
          else public.mh_public_api_rate_limits.window_started_at
        end
  returning request_count, window_started_at into current_count, current_window;

  return current_count <= p_limit;
end;
$$;

revoke all on function public.consume_mh_public_api_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_mh_public_api_rate_limit(text, integer, integer) to service_role;
