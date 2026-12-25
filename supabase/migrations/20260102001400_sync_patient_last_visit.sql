-- =============================================================================
-- CardEase - keep patients.last_visit in step with the visit flow
--
-- patients.last_visit is stamped at record creation/import and defaults to
-- now(), so the patient chart can show a "last visit" that never happened and
-- the patients list sorts on that stale value. The visit flow is the source of
-- truth: every non-cancelled encounter advances the column, and cancelling the
-- newest encounter recomputes it. The backfill at the bottom repairs records
-- that already have encounters.
--
-- The column only ever moves forward except when a visit is cancelled, so
-- correcting a historical row by hand is never overwritten by a late insert.
-- =============================================================================

create or replace function public.sync_patient_last_visit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'cancelled' then
    -- The encounter that had advanced the column no longer counts, so fall
    -- back to the newest one that is still open or completed.
    update public.patients p
       set last_visit = coalesce(
             (
               select max(v.checked_in_at)
               from public.visits v
               where v.patient_id = new.patient_id
                 and v.id <> new.id
                 and v.status <> 'cancelled'
             ),
             p.last_visit
           )
     where p.id = new.patient_id
       and p.hospital_id = new.hospital_id;
  else
    update public.patients
       set last_visit = greatest(last_visit, new.checked_in_at)
     where id = new.patient_id
       and hospital_id = new.hospital_id;
  end if;

  return new;
end;
$$;

-- Trigger functions are invoked by the table, not called by clients.
revoke all on function public.sync_patient_last_visit() from public;

drop trigger if exists visits_sync_patient_last_visit on public.visits;

create trigger visits_sync_patient_last_visit
after insert or update of checked_in_at, status on public.visits
for each row
execute function public.sync_patient_last_visit();

-- Backfill: one pass over the encounters that already exist.
update public.patients p
set last_visit = v.last_checked_in
from (
  select patient_id, max(checked_in_at) as last_checked_in
  from public.visits
  where status <> 'cancelled'
  group by patient_id
) v
where v.patient_id = p.id
  and v.last_checked_in > p.last_visit;
