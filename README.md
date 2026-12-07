# The Forrest Log

**[Try it now](https://the-forrest-log.vercel.app)**

A personal practice tracking web app for Forrest Yoga practitioners. Log sessions, build pose sequences using a tarot card-style library, and reflect on your growth over time.

---

## Features

- **Practice Log** — Record sessions with date, class theme, peak pose, condition (before/after), props used, and notes
- **Pose Library** — 297 Forrest Yoga poses displayed as tarot cards, filterable by category
- **Sequence Builder** — Build and reorder pose sequences with drag-and-drop within the log form
- **Peak Pose Picker** — Select a peak pose from the full library directly in the log form
- **Calendar View** — Filter logs by date via a sticky calendar panel
- **Auth** — Email and Google login via Supabase Auth; all data is user-scoped with RLS

---

## Screenshots

### Practice Log

Browse practice entries or select a marked day on the calendar to filter the list.

![Practice Log calendar and sample entries](docs/screenshots/practice-log.jpg)

### Pose Library

Browse the hand-drawn cards, filter by category, or search by pose name.

![Pose Library with hand-drawn yoga cards and category filters](docs/screenshots/practice-poses.jpg)

### Edit a Practice Log

Update the peak pose, props, notes, and saved sequence from the same form.

![Edit Log form with a peak pose, selected props, and a five-pose practice sequence](docs/screenshots/practice-edit.jpg)

### Sequence Builder

Add poses from the library to a log and arrange them in practice order.

![Sequence Builder with five selected poses and the Save Sequence button](docs/screenshots/practice-sequence.jpg)

---

## Tech Stack

| Area | Technology |
|------|------------|
| Framework | Next.js 16.4.3 (App Router) |
| UI Runtime | React + React DOM 19.2.3 |
| Language | TypeScript |
| Database | Supabase (PostgreSQL) |
| ORM | Prisma |
| Auth | Supabase Auth |
| Styling | shadcn/ui + Tailwind CSS v4 |
| Drag & Drop | @dnd-kit |
| Package Manager | pnpm |
| Deployment | Vercel |

---

## Getting Started

### Prerequisites

- Node.js 24 (see `.nvmrc`; Next.js requires 20.9+)
- pnpm
- A Supabase project

### Environment Variables

Create a `.env` file (also read by the Prisma CLI and seed scripts):

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY=your_supabase_publishable_key
DATABASE_URL=your_database_url
DIRECT_URL=your_direct_database_url
```

### Install & Run

```bash
pnpm install
pnpm prisma migrate deploy
pnpm db:seed
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Database Setup

Run migrations and seed the pose library:

```bash
# Apply migrations
pnpm db:migrate

# Seed 297 poses
pnpm db:seed
```

To compose a pose card from a transparent character PNG, pass the pose number from the JSON list.

```bash
node scripts/compose-hand-drawn-pose-card.cjs ./tree-character.png 31
```

Review the WebP in `output/pose-character-sample/` and copy it to the corresponding filename in `public/pose-images/`. When a pose needs a new image URL, preview it with `pnpm pose:sync-images --dry-run "Tree Pose"` before running the same command without `--dry-run`.

---

## Project Structure

```
app/
  log/          — Practice log page + server actions
  poses/        — Pose library page
  login/        — Auth page
components/
  common/       — Shared UI components (ForrestButton, ForrestDialog, ConditionStars, …)
  log/          — Log feature components (PracticeLogForm, LogDetailView, SequencePicker, …)
  poses/        — Pose feature components (PoseCard, PoseCategoryFilter, …)
  ui/           — shadcn-managed primitives
docs/
  PRD.md        — Product requirements
  epics/        — Epic-level goals
  stories/      — Story-level acceptance criteria
  decisions/    — Architecture decision records
prisma/
  schema.prisma — Database schema
  seed.ts       — Pose seeding script
scripts/        — Pose import and image generation utilities
public/
  pose-images/  — Static WebP pose illustrations
```

---

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start development server |
| `pnpm build` | Production build |
| `pnpm db:migrate` | Apply Prisma migrations |
| `pnpm db:seed` | Seed pose data |
| `pnpm pose:sync-images "Pose Name"` | Update the image URL for the named pose |
