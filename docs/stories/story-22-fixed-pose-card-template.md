# Story 22: Compose Pose Illustrations with a Fixed Card Template

**Related Epic:** Epic 05 — Consistent Pose Images
**Status:** in progress

## Goal

Give generated pose cards identical frame dimensions, text placement, and illustration bounds.

## Background Knowledge

The generator already supplies docs/design-references/card-template.png to images.edit() as a reference. The model redraws the full card, including its frame and labels, so the reference does not enforce identical output geometry. Deterministic composition reuses the same frame pixels and renders labels from JSON.

## Acceptance Criteria

- [ ] Inspect the existing template's background and illustration area. Review the proposed layer order and code before implementation.
- [x] Define fixed output dimensions, frame placement, illustration bounds, and label positions based on the existing template.
- [x] Render English/Sanskrit names and numbering from JSON. Reduce the label font size for longer names.
- [ ] Keep gpt-image-1.5 and revise generation to produce the practitioner illustration for the fixed template. Prototype composition with existing usable assets first.
- [ ] Review 2–3 representative samples for matching frames, legible labels, complete poses, background integration, and consistent margins.
- [ ] Save prototype outputs separately and preserve existing published images until approval.

## Progress

- Composed six WebP cards using the fixed frame and JSON labels. Added the latest three to `public/pose-images/` for Warrior Pose II, Intense Leg Stretch Pose C, and Extended Triangle Pose.
- Verified the three paths with `pose:sync-images --dry-run`. After the development project resumed, synced the three URLs and verified all three values by reading the database again.
- Pending browser checks in the development Pose Library and log picker. All three image URLs returned HTTP 404 in production. Deploy the image files before syncing production, then verify the pose cache has refreshed.

## Scope

Template preparation, illustration generation, and WebP composition. Further model comparisons, bulk generation, and pose-anatomy corrections will be separate work.

## Files to Review

- scripts/generate-pose-images.ts
- scripts/forrest-poses.json
- docs/design-references/card-template.png
- scripts/import-pose-images.ts
