import { Capacitor } from "@capacitor/core";
import { CapacitorSQLite, SQLiteConnection } from "@capacitor-community/sqlite";

export interface PracticeLog {
  id: string;
  practice_date: string;
  pose_name: string;
  notes: string;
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
      notes TEXT NOT NULL
    );
  `);
  return db;
}

let connection: ReturnType<typeof initialize> | undefined;

function getDatabase() {
  connection ??= initialize();
  return connection;
}

export async function loadLogs(): Promise<PracticeLog[]> {
  const db = await getDatabase();
  const result = await db.query("SELECT id, practice_date, pose_name, notes FROM practice_logs ORDER BY practice_date DESC, rowid DESC");
  return result.values ?? [];
}

export async function saveLog(date: string, pose: string, notes: string): Promise<PracticeLog> {
  const db = await getDatabase();
  const log = { id: crypto.randomUUID(), practice_date: date, pose_name: pose, notes };
  await db.run("INSERT INTO practice_logs (id, practice_date, pose_name, notes) VALUES (?, ?, ?, ?)", [
    log.id, log.practice_date, log.pose_name, log.notes,
  ]);
  if (browser) await sqlite.saveToStore(name);
  return log;
}
