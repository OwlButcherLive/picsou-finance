- **The daily bank sync can be turned off from the admin page.** Its card now carries an enable
  toggle, stored under `scheduler.daily-sync-enabled`. When it is off, Picsou only syncs when the
  member asks; balance snapshots keep their first daily time and a manual sync is unaffected.
  Turning it back on waits for the next configured time instead of replaying the skipped slots.
