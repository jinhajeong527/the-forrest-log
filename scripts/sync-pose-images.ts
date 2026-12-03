/**
 * Sync Pose Image URLs
 *
 * Updates imageUrl for each pose in the DB based on whether the corresponding
 * file exists in public/pose-images/. Does not delete or recreate any poses.
 *
 * Usage:
 *   pnpm pose:sync-images
 *   pnpm pose:sync-images --dry-run "Half Moon Pose" "Side Plank Pose"
 *   pnpm pose:sync-images "Half Moon Pose" "Side Plank Pose"
 */

import "dotenv/config";
import * as fs from "fs";
import * as path from "path";
import { parseArgs } from "node:util";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/lib/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const IMAGES_DIR = path.join(process.cwd(), "public/pose-images");
const POSES_JSON = path.join(process.cwd(), "scripts/forrest-poses.json");

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

interface PoseEntry {
  name: string;
}

async function main() {
  const poseEntries: PoseEntry[] = JSON.parse(
    fs.readFileSync(POSES_JSON, "utf-8")
  );

  const { values, positionals: poseNames } = parseArgs({
    allowPositionals: true,
    options: { "dry-run": { type: "boolean" } },
  });

  if (values["dry-run"] && poseNames.length === 0) {
    throw new Error("Specify at least one pose name for --dry-run.");
  }

  if (poseNames.length > 0) {
    const updates = [...new Set(poseNames)].map((name) => {
      const matches = poseEntries
        .map((entry, index) => ({ entry, index }))
        .filter(({ entry }) => entry.name === name);
      if (matches.length !== 1) {
        throw new Error(`Expected one JSON entry for "${name}", found ${matches.length}.`);
      }
      const filename = `${matches[0].index + 1}-${toSlug(name)}.webp`;
      if (!fs.existsSync(path.join(IMAGES_DIR, filename))) {
        throw new Error(`Missing image: ${filename}`);
      }
      return { name, imageUrl: `/pose-images/${filename}` };
    });

    if (values["dry-run"]) {
      console.table(updates);
      return;
    }

    await prisma.$transaction(async (tx) => {
      for (const { name, imageUrl } of updates) {
        const { count } = await tx.pose.updateMany({
          where: { name },
          data: { imageUrl },
        });
        if (count !== 1) {
          throw new Error(`Expected one database row for "${name}", found ${count}.`);
        }
      }
    });
    console.table(updates);
    return;
  }

  let withImage = 0;
  let withoutImage = 0;
  let notFound = 0;

  for (let i = 0; i < poseEntries.length; i++) {
    const entry = poseEntries[i];
    const number = i + 1;
    const slug = toSlug(entry.name);
    const filename = `${number}-${slug}.webp`;
    const imageExists = fs.existsSync(path.join(IMAGES_DIR, filename));
    const imageUrl = imageExists ? `/pose-images/${filename}` : null;

    const result = await prisma.pose.updateMany({
      where: { name: entry.name },
      data: { imageUrl },
    });

    if (result.count === 0) {
      notFound++;
    } else if (imageExists) {
      withImage++;
    } else {
      withoutImage++;
    }
  }

  console.log(`✅ Done.`);
  console.log(`   With image:    ${withImage}`);
  console.log(`   Without image: ${withoutImage}`);
  if (notFound > 0) {
    console.log(`   Not in DB:     ${notFound} (run pnpm db:seed first)`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
