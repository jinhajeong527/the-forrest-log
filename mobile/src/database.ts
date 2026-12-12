import { Capacitor } from "@capacitor/core";
import { CapacitorSQLite, SQLiteConnection } from "@capacitor-community/sqlite";

import { createPracticeStore, type PracticeLog } from "./practice-store";
export { emptyDetails, type PracticeDetails, type PracticeLog } from "./practice-store";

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
  return createPracticeStore(db);
}

let connection: ReturnType<typeof initialize> | undefined;

function getDatabase() {
  connection ??= initialize();
  return connection;
}

export async function loadLogs() {
  return (await getDatabase()).load();
}

export async function saveLog(log: PracticeLog) {
  await (await getDatabase()).save(log);
  if (browser) await sqlite.saveToStore(name);
}

export async function deleteLog(id: string) {
  await (await getDatabase()).remove(id);
  if (browser) await sqlite.saveToStore(name);
}
