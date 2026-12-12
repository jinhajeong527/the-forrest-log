import type { SQLiteDBConnection } from "@capacitor-community/sqlite";

export interface PracticeDetails {
  theme: string;
  props: string[];
  before: number | null;
  after: number | null;
  sequence: string[];
}

export const emptyDetails: PracticeDetails = {
  theme: "", props: [], before: null, after: null, sequence: [],
};

export interface PracticeLog {
  id: string;
  practice_date: string;
  pose_name: string;
  notes: string;
  details: PracticeDetails;
}

type SqliteConnection = Pick<SQLiteDBConnection, "execute" | "query" | "run">;
type StoredPracticeLog = Omit<PracticeLog, "details"> & { details: string };

export async function createPracticeStore(db: SqliteConnection) {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS practice_logs (
      id TEXT PRIMARY KEY NOT NULL,
      practice_date TEXT NOT NULL,
      pose_name TEXT NOT NULL,
      notes TEXT NOT NULL,
      details TEXT NOT NULL DEFAULT '{}'
    );
  `);
  const columns = await db.query("PRAGMA table_info(practice_logs)");
  if (!columns.values?.some(({ name }) => name === "details")) {
    await db.execute("ALTER TABLE practice_logs ADD COLUMN details TEXT NOT NULL DEFAULT '{}'");
  }

  return {
    async load(): Promise<PracticeLog[]> {
      const result = await db.query("SELECT id, practice_date, pose_name, notes, details FROM practice_logs ORDER BY practice_date DESC, rowid DESC");
      const rows = (result.values ?? []) as StoredPracticeLog[];
      return rows.map((row) => ({
        ...row,
        details: { ...emptyDetails, ...JSON.parse(row.details) },
      }));
    },
    async save(log: PracticeLog) {
      await db.run(
        "INSERT INTO practice_logs (id, practice_date, pose_name, notes, details) VALUES (?, ?, ?, ?, ?) " +
        "ON CONFLICT(id) DO UPDATE SET practice_date = excluded.practice_date, pose_name = excluded.pose_name, notes = excluded.notes, details = excluded.details",
        [log.id, log.practice_date, log.pose_name, log.notes, JSON.stringify(log.details)],
      );
    },
    async remove(id: string) {
      await db.run("DELETE FROM practice_logs WHERE id = ?", [id]);
    },
  };
}
