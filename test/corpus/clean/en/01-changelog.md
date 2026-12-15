# Changelog

## 0.4.0

The importer now reads CSV files with a byte order mark. Before this release it treated the mark as part of the first column name, so a column called `id` came through as something else and every lookup on it failed. Nobody noticed for three weeks because most exports we test with come from a tool that never writes the mark.

Imports of files larger than 2 GB no longer run out of memory. The reader streams rows instead of loading the file, and peak memory on our 5 GB test file went from 7.1 GB to 180 MB. Import time went up by about four percent, which we think is a fair trade.

The `--dry-run` flag prints the first ten rows it would write and then stops. It used to print every row, which made it useless on large files.

## 0.3.2

Fixed a crash when a column name contained a dot. The config parser split on the dot and looked for a nested key that did not exist. Column names are now quoted before parsing.

The default batch size dropped from 10,000 to 2,000 rows. With the old value a single bad row rolled back a large amount of work, and people kept asking why imports restarted from the beginning. Smaller batches mean more round trips to the database, so imports over a slow link take a little longer.

## 0.3.1

The docs said the tool needs Python 3.8. It has needed 3.10 since 0.3.0, when we started using match statements. The docs are fixed, and the installer now checks the version and refuses to continue on anything older.

## 0.3.0

First release with the plugin interface. Plugins can rename columns, drop rows and add computed fields. Two plugins ship with the tool: one trims whitespace and one converts dates written as day, month, year into ISO format. Writing your own takes one class with two methods; the README has an example that fits on one screen.
