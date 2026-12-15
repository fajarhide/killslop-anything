# Release 2.6

## Offline mode

The app now works without a connection. Notes you write offline are saved on the device and sent when the connection comes back. If the same note was changed on another device in the meantime, you get both versions side by side and pick one. We tested this with a week of edits made on a phone in flight mode, and every note came through.

Offline mode is on by default. You can turn it off in settings if you would rather see an error than wait for a sync.

## Faster search

Search results show up while you type. On an account with 20,000 notes the first results appear in about 80 ms, down from 600 ms in 2.5. The index is built on the device, so search also works offline.

## Smaller changes

- Dark mode follows the system setting unless you pick one.
- Shared notes show who changed them last and when.
- The export to Markdown keeps checkboxes and tables. It used to turn tables into plain text.
- Pasting an image from the clipboard works in the desktop app.

## Fixed

- Notes with more than 64 attachments could not be opened on Android. They open now.
- The reminder for a note set to "every last Friday" fired on the wrong day in months with five Fridays.
- Searching for a word with an apostrophe returned nothing.

## Known issues

On iPads with an external keyboard, the shortcut for a new note sometimes opens the search box instead. We know where the bug is and the fix will ship in 2.6.1, which is planned for the second week of next month.

Thanks to everyone who sent crash reports during the beta. About a third of the fixes in this release came from them.
