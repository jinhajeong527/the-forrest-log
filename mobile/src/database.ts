import { Capacitor } from "@capacitor/core";
import { CapacitorSQLite, SQLiteConnection } from "@capacitor-community/sqlite";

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

const name = "forrest_practice";
const sqlite = new SQLiteConnection(CapacitorSQLite);
const browser = Capacitor.getPlatform() === "web";

async function initialize() {
  if (browser) {
    const { defineCustomElements } = await import("jeep-sqlite/loader");
    await defineCustomElements(window);
    const element = document.createElement("jeep-sqlite");
    element.setAttribute("wasm-path", "/assets");
    document.body.append(element);
    await customElements.whenDefined("jeep-sqlite");
    await sqlite.initWebStore();
  }

  const db = await sqlite.createConnection(name, false, "no-encryption", 1, false);
  await db.open();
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
  return db;
}

let connection: ReturnType<typeof initialize> | undefined;

function getDatabase() {
  connection ??= initialize();
  return connection;
}

export async function loadLogs(): Promise<PracticeLog[]> {
  const db = await getDatabase();
  const result = await db.query("SELECT id, practice_date, pose_name, notes, details FROM practice_logs ORDER BY practice_date DESC, rowid DESC");
  return (result.values ?? []).map((row) => ({
    ...row,
    details: { ...emptyDetails, ...JSON.parse(row.details) },
  }));
}

export async function saveLog(log: PracticeLog) {
  const db = await getDatabase();
  await db.run(
    "INSERT INTO practice_logs (id, practice_date, pose_name, notes, details) VALUES (?, ?, ?, ?, ?) " +
    "ON CONFLICT(id) DO UPDATE SET practice_date = excluded.practice_date, pose_name = excluded.pose_name, notes = excluded.notes, details = excluded.details",
    [log.id, log.practice_date, log.pose_name, log.notes, JSON.stringify(log.details)],
  );
  if (browser) await sqlite.saveToStore(name);
}

export async function deleteLog(id: string) {
  const db = await getDatabase();
  await db.run("DELETE FROM practice_logs WHERE id = ?", [id]);
  if (browser) await sqlite.saveToStore(name);
}
