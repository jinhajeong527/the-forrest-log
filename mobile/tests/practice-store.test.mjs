import { deepStrictEqual } from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { createPracticeStore, emptyDetails } from "../src/practice-store.ts";

function connect(file) {
  const db = new DatabaseSync(file);
  return {
    close: () => db.close(),
    execute: async (sql) => db.exec(sql),
    query: async (sql) => ({ values: db.prepare(sql).all() }),
    run: async (sql, values) => db.prepare(sql).run(...values),
  };
}

const practice = {
  id: "practice-a",
  practice_date: "2026-12-12",
  pose_name: "Bridge Pose",
  notes: "Slow breaths before the lift.",
  details: {
    theme: "Grounded Backbends",
    props: ["Blanket", "Block"],
    before: 2,
    after: 4,
    sequence: ["Child Pose", "Bridge Pose", "Child Pose"],
  },
};

test("restores a saved practice and sequence order after closing and reopening SQLite", async () => {
  const dir = mkdtempSync(join(tmpdir(), "forrest-practice-"));
  try {
    const file = join(dir, "practices.sqlite");
    const writer = connect(file);
    try {
      await (await createPracticeStore(writer)).save(practice);
    } finally {
      writer.close();
    }
    const reader = connect(file);
    try {
      deepStrictEqual(await (await createPracticeStore(reader)).load(), [practice]);
    } finally {
      reader.close();
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("updates one practice without duplicating it and deletes only the selected practice", async () => {
  const db = connect(":memory:");
  try {
    const store = await createPracticeStore(db);
    const other = { ...practice, id: "practice-b", practice_date: "2026-12-11" };
    await store.save(practice);
    await store.save(other);
    const changed = {
      ...practice,
      notes: "Updated after practice.",
      details: { ...practice.details, sequence: ["Bridge Pose", "Child Pose"] },
    };
    await store.save(changed);
    deepStrictEqual(await store.load(), [changed, other]);
    await store.remove(changed.id);
    deepStrictEqual(await store.load(), [other]);
  } finally {
    db.close();
  }
});

test("keeps legacy records when adding practice details and can reopen the upgraded schema", async () => {
  const db = connect(":memory:");
  try {
    await db.execute(`
      CREATE TABLE practice_logs (
        id TEXT PRIMARY KEY NOT NULL,
        practice_date TEXT NOT NULL,
        pose_name TEXT NOT NULL,
        notes TEXT NOT NULL
      );
    `);
    const { details, ...legacy } = practice;
    await db.run("INSERT INTO practice_logs VALUES (?, ?, ?, ?)", Object.values(legacy));
    const upgraded = await createPracticeStore(db);
    deepStrictEqual(await upgraded.load(), [{ ...legacy, details: emptyDetails }]);
    await upgraded.save({ ...legacy, details });
    deepStrictEqual(await (await createPracticeStore(db)).load(), [practice]);
  } finally {
    db.close();
  }
});
