# Story 22: Compose Pose Illustrations with a Fixed Card Template

**Related Epic:** Epic 05 — Consistent Pose Images
**Status:** in progress

## Goal

Give generated pose cards identical frame dimensions, text placement, and illustration bounds.

## Background Knowledge

The original generator uses the template as a reference and redraws the frame and labels. For this batch, Codex generated the practitioner illustrations. The local composition script reused the same template PNG and rendered the English and Sanskrit labels and numbers from JSON.

## Acceptance Criteria

- [ ] Inspect the existing template's background and illustration area. Review the proposed layer order and code before implementation.
- [x] Define fixed output dimensions, frame placement, illustration bounds, and label positions based on the existing template.
- [x] Render English/Sanskrit names and numbering from JSON. Reduce the label font size for longer names.
- [x] Generate standalone practitioner illustrations and compose them with the fixed template.
- [ ] Review 2–3 representative samples for matching frames, legible labels, complete poses, background integration, and consistent margins.
- [ ] Save prototype outputs separately and preserve existing published images until approval.

## Progress

- Added 14 WebP cards for existing poses. The latest eight are Eagle, Fish, Bow, Half Chair, Camel, Dancer, Humble Warrior, and Easy Boat.
- Used `compose-pose-card-sample.cjs` locally for composition. The existing API image generator was unchanged. `sync-pose-images.ts` updates the URLs for named poses.
- Synced all 14 URLs to the development database and verified them by reading back the stored values. Browser checks in the Pose Library and log picker are pending.
- Deploy the WebPs before syncing production, then verify the pose cache has refreshed.
