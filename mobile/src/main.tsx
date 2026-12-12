import { useEffect, useState, type FormEvent } from "react";
import { createRoot } from "react-dom/client";
import { loadLogs, saveLog, type PracticeLog } from "./database";
import "./styles.css";

interface Pose {
  name: string;
  sanskritName?: string;
  image: string | null;
}

function today() {
  const date = new Date();
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, "0")).join("-");
}

async function loadPoses(): Promise<Pose[]> {
  const response = await fetch("/poses.json");
  if (!response.ok) throw new Error("Could not load poses");
  return response.json();
}

function App() {
  const [poses, setPoses] = useState<Pose[]>([]);
  const [logs, setLogs] = useState<PracticeLog[]>([]);
  const [date, setDate] = useState(today);
  const [notes, setNotes] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Pose | null>(null);
  const [picking, setPicking] = useState(false);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([loadPoses(), loadLogs()]).then(([catalog, entries]) => {
      setPoses(catalog);
      setLogs(entries);
      setReady(true);
    }).catch(() => setError("Could not open the local journal. Close and reopen the app to try again."));
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || !date || !selected || saving) return;
    setSaving(true);
    setError("");
    try {
      await saveLog(date, selected.name, notes.trim());
      setLogs(await loadLogs());
      setSelected(null);
      setNotes("");
    } catch {
      setError("Could not save the practice. Your form is still here.");
    } finally {
      setSaving(false);
    }
  }

  if (picking) {
    const query = search.trim().toLowerCase();
    const matches = poses.filter(({ name, sanskritName }) =>
      name.toLowerCase().includes(query) || sanskritName?.toLowerCase().includes(query)
    );
    return (
      <main>
        <header><button type="button" className="quiet" onClick={() => setPicking(false)}>Back to log</button><h1>Choose a pose</h1></header>
        <label className="field">Search poses<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
        {matches.length === 0 && <p>No poses found.</p>}
        <ul className="pose-grid">
          {matches.map((pose) => (
            <li key={pose.name}>
              <button type="button" className="pose" onClick={() => { setSelected(pose); setPicking(false); }}>
                {pose.image && <img src={`/pose-images/${pose.image}`} alt="" loading="lazy" width="110" height="147" />}
                <span>{pose.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </main>
    );
  }

  return (
    <main>
      <header><div className="brand">The Forrest Log</div><h1>Practice Log</h1></header>
      <form onSubmit={submit}>
        <label className="field">Date<input type="date" required value={date} onChange={(event) => setDate(event.target.value)} /></label>
        <div className="field"><span>Peak pose</span>
          <button type="button" className="pose-field" disabled={!ready || saving} onClick={() => { setSearch(""); setPicking(true); }}>
            {selected?.image && <img src={`/pose-images/${selected.image}`} alt="" width="36" height="48" />}
            {selected ? selected.name : "Choose a pose"}
          </button>
        </div>
        <label className="field">Notes <textarea rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} /></label>
        <button className="primary" type="submit" disabled={!ready || !selected || saving}>{saving ? "Saving…" : "Save practice"}</button>
        {error && <p role="alert">{error}</p>}
      </form>
      <section aria-labelledby="saved">
        <h2 id="saved">Saved practices</h2>
        {ready && logs.length === 0 && <p>No practices yet.</p>}
        {logs.map((log) => (
          <article key={log.id}>
            <time dateTime={log.practice_date}>{log.practice_date}</time>
            <h3>{log.pose_name}</h3>
            {log.notes && <p>{log.notes}</p>}
          </article>
        ))}
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
