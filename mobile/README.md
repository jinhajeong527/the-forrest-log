# The Forrest Log for iOS

The app opens directly to Practice Log. Pick a pose, enter a practice date and optional notes, and save the entry to local SQLite. The pose catalog and illustrations are bundled from the repository's existing assets. The app does not need Supabase credentials.

## Browser preview

From `mobile/` with Node.js 24 and pnpm:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

The browser preview uses SQLite via WebAssembly and persists the database in IndexedDB under its own origin. Choose a pose, save a practice, then reload and confirm the entry is still listed.

## iOS

Install full Xcode with an iOS simulator runtime, then use the checked-in Capacitor project:

```sh
pnpm install --frozen-lockfile
pnpm ios:sync
pnpm ios:open
```

Run on a simulator or device from Xcode. Check that you can open the picker, save a practice, and relaunch with the entry still present. On a device, repeat in airplane mode to verify offline behavior. Native iOS execution was not verified on the development machine.

The bundle ID and Capacitor artwork are prototype defaults. Choose the final bundle ID and app artwork before configuring release signing.
