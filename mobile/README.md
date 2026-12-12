# The Forrest Log for iOS

The app opens directly to Practice Log. Create, edit, or delete logs, and filter them using the calendar. Each entry can include a date, class theme, peak pose, props, before/after ratings, notes, and a sequence. Add or remove sequence poses and reorder by dragging the cards with a finger or mouse, or with the keyboard. Browse the Pose Library or use its search and category filters. The pose catalog and illustrations are bundled from the repository's existing assets. The app does not need Supabase credentials.

## Browser preview

From `mobile/` with Node.js 24 and pnpm:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

The browser preview uses SQLite via WebAssembly and persists the database in IndexedDB under its own origin. Choose a pose, select props and ratings, add and reorder sequence poses, then save and reload. Confirm the values and order remain, filter by the practice date, and reopen the entry to edit it.

## Automated tests

Run `pnpm test` from `mobile/` with Node.js 24. The tests use SQLite through Node to exercise the SQL shared by the browser preview and iOS app. They cover reopening a database file, updating and deleting by ID, sequence order, and upgrading a database created by the first mobile prototype.

## iOS

Install full Xcode with an iOS simulator runtime, then use the checked-in Capacitor project:

```sh
pnpm install --frozen-lockfile
pnpm ios:sync
pnpm ios:open
```

Run on a simulator or device from Xcode. Check that you can open the picker, save a practice, and relaunch with the entry still present. On a device, repeat in airplane mode to verify offline behavior. Native iOS execution was not verified on the development machine.

The bundle ID and Capacitor artwork are prototype defaults. Choose the final bundle ID and app artwork before configuring release signing.
