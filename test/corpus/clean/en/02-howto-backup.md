# Back up the database before an upgrade

Run these steps on the database host, as the user that owns the data directory. They take about ten minutes on a 40 GB database.

1. Stop the application so nothing writes during the dump. Check that the connection count is zero:

   ```sh
   psql -c "select count(*) from pg_stat_activity where datname = 'app'"
   ```

2. Dump the database in the custom format, which compresses well and lets you restore single tables later:

   ```sh
   pg_dump -Fc -f /backup/app-$(date +%F).dump app
   ```

3. Copy the dump off the host. A backup that lives on the same disk as the database does not protect you from the failure you are most likely to have.

4. Restore the dump into a scratch database and count the rows in the three largest tables. Compare them with the live numbers you noted before the dump. If they differ, stop and find out why before you upgrade.

5. Start the application again.

A few notes from the last time we did this. The dump of the events table took longer than everything else combined, because it has no primary key and the planner reads it in one pass. That is expected. The restore printed warnings about a missing role called `reporting`; the role only exists in production, and the warnings are harmless in a scratch database.

If the copy in step 3 is slow, check whether the link is shared with the nightly sync job. We once spent an hour waiting on a copy that was fighting the sync for bandwidth. Moving the backup to before 22:00 fixed it.

Keep the last three dumps and delete older ones by hand. We tried automating the cleanup and it deleted the only good dump after two failed runs in a row, so now a person decides.
