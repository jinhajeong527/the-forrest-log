import { useEffect, useState, type FormEvent } from "react";
import { createRoot } from "react-dom/client";
import { deleteLog, emptyDetails, loadLogs, saveLog, type PracticeDetails, type PracticeLog } from "./database";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/geist/400.css";
import { PROP_LABELS, PROP_ORDER, PropSvg } from "../../components/log/PropSvg";
import "./styles.css";

interface Pose {
  name: string;
  sanskritName?: string;
  categories: string[];
  image: string | null;
}

const starPath = "M11 1.5l2.53 5.13 5.66.82-4.1 3.99.97 5.63L11 14.27l-5.06 2.8.97-5.63-4.1-3.99 5.66-.82z";

function Star() {
  return <svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22"><path d={starPath} fill="currentColor" /></svg>;
}

function dateKey(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part) => String(part).padStart(2, "0")).join("-");
}

function Calendar({ selected, dates, onSelect }: {
  selected: string;
  dates: Set<string>;
  onSelect: (date: string) => void;
}) {
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const year = month.getFullYear();
  const index = month.getMonth();
  const count = new Date(year, index + 1, 0).getDate();
  return (
    <section aria-label="Practice calendar">
      <div className="row spread">
        <button type="button" aria-label="Previous month" onClick={() => setMonth(new Date(year, index - 1, 1))}>‹</button>
        <strong>{month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</strong>
        <button type="button" aria-label="Next month" onClick={() => setMonth(new Date(year, index + 1, 1))}>›</button>
      </div>
      <div className="calendar">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => <span key={day}>{day}</span>)}
        {Array.from({ length: month.getDay() }, (_, i) => <span key={i} />)}
        {Array.from({ length: count }, (_, i) => {
          const day = i + 1;
          const key = dateKey(new Date(year, index, day));
          return <button key={key} type="button" aria-label={`${key}${dates.has(key) ? ", has practice" : ""}`} aria-pressed={selected === key} onClick={() => onSelect(selected === key ? "" : key)}>{day}{dates.has(key) && <span className="dot" />}</button>;
        })}
      </div>
    </section>
  );
}

function PoseCatalog({ poses, title, onBack, onSelect }: {
  poses: Pose[];
  title: string;
  onBack?: () => void;
  onSelect: (pose: Pose) => void;
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const categories = [...new Set(poses.flatMap((pose) => pose.categories))].sort();
  const query = search.trim().toLowerCase();
  const matches = poses.filter((pose) => (!category || pose.categories.includes(category)) &&
    (pose.name.toLowerCase().includes(query) || pose.sanskritName?.toLowerCase().includes(query)));
  return (
    <>
      <header>
        {onBack && <button type="button" className="quiet" onClick={onBack}>Back to log</button>}
        <h1>{title}</h1>
      </header>
      <div className="row filters">
        <label className="field">Search poses<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
        <label className="field">Category<select value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="">All poses</option>
          {categories.map((name) => <option key={name} value={name}>{name.toLowerCase().replaceAll("_", " ")}</option>)}
        </select></label>
      </div>
      {matches.length === 0 && <p>No poses found.</p>}
      <ul className="pose-grid">
        {matches.map((pose) => <li key={pose.name}><button type="button" className="pose" onClick={() => onSelect(pose)}>
          {pose.image && <img src={`/pose-images/${pose.image}`} alt="" loading="lazy" width="110" height="147" />}
          <span>{pose.name}</span>
        </button></li>)}
      </ul>
    </>
  );
}

function App() {
  const [poses, setPoses] = useState<Pose[]>([]);
  const [logs, setLogs] = useState<PracticeLog[]>([]);
  const [filter, setFilter] = useState("");
  const [draft, setDraft] = useState<PracticeLog | null>(null);
  const [picking, setPicking] = useState<"peak" | "sequence" | null>(null);
  const [library, setLibrary] = useState(false);
  const [preview, setPreview] = useState<Pose | null>(null);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([fetch("/poses.json").then((response) => {
      if (!response.ok) throw new Error("Could not load poses");
      return response.json();
    }), loadLogs()]).then(([catalog, entries]) => {
      setPoses(catalog);
      setLogs(entries);
      setReady(true);
    }).catch(() => setError("Could not open the local journal. Reopen the app to try again."));
  }, []);

  function changeDraft(changes: Partial<PracticeLog>) {
    setDraft((entry) => entry && { ...entry, ...changes });
  }

  function changeDetails(changes: Partial<PracticeDetails>) {
    setDraft((entry) => entry && { ...entry, details: { ...entry.details, ...changes } });
  }

  async function mutate(operation: () => Promise<void>) {
    setSaving(true);
    setError("");
    try {
      await operation();
      setLogs(await loadLogs());
      setDraft(null);
    } catch {
      setError("Could not update the local journal. Try again.");
    } finally {
      setSaving(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (draft && !saving) void mutate(() => saveLog({ ...draft, notes: draft.notes.trim() }));
  }

  function reorder(sequence: string[], index: number, offset: number) {
    const ordered = [...sequence];
    [ordered[index], ordered[index + offset]] = [ordered[index + offset], ordered[index]];
    changeDetails({ sequence: ordered });
  }

  const saved = filter ? logs.filter((log) => log.practice_date === filter) : logs;
  const existing = draft && logs.some((log) => log.id === draft.id);

  return <main>
    {!draft && <nav aria-label="Main navigation" className="row">
      <button type="button" aria-pressed={!library} onClick={() => { setLibrary(false); setPreview(null); }}>Practice Log</button>
      <button type="button" aria-pressed={library} onClick={() => setLibrary(true)}>Pose Library</button>
    </nav>}
    {error && <p role="alert">{error}</p>}
    {picking ? <PoseCatalog poses={poses} title={picking === "peak" ? "Choose a peak pose" : "Add a sequence pose"} onBack={() => setPicking(null)} onSelect={(pose) => {
      if (picking === "peak") changeDraft({ pose_name: pose.name });
      else if (draft) changeDetails({ sequence: [...draft.details.sequence, pose.name] });
      setPicking(null);
    }} /> : library ? preview ? <>
      <button type="button" className="quiet" onClick={() => setPreview(null)}>Back to library</button>
      <h1>{preview.name}</h1>
      {preview.image && <img className="preview" src={`/pose-images/${preview.image}`} alt={preview.name} />}
    </> : <PoseCatalog poses={poses} title="Pose Library" onSelect={setPreview} /> : draft ? <>
      <header><h1>{existing ? "Edit Log" : "New Log"}</h1></header>
      <form onSubmit={submit}>
        <fieldset disabled={saving}>
          <label className="field">Date<input type="date" required value={draft.practice_date} onChange={(event) => changeDraft({ practice_date: event.target.value })} /></label>
          <label className="field">Class Theme<input value={draft.details.theme} onChange={(event) => changeDetails({ theme: event.target.value })} /></label>
          <div className="field"><span>Peak Pose</span><button type="button" onClick={() => setPicking("peak")}>{draft.pose_name || "Choose a pose"}</button>
            {draft.pose_name && <button type="button" className="quiet" onClick={() => changeDraft({ pose_name: "" })}>Clear peak pose</button>}
          </div>
          <div className="field"><span>Props</span><div className="prop-grid">
            {PROP_ORDER.map((id) => {
              const prop = PROP_LABELS[id];
              return <button key={id} type="button" aria-pressed={draft.details.props.includes(prop)} onClick={() => {
              const selected = draft.details.props;
              changeDetails({ props: selected.includes(prop) ? selected.filter((item) => item !== prop) : [...selected, prop] });
              }}><PropSvg prop={id} /><span>{prop}</span></button>;
            })}
          </div></div>
          {([["before", "Condition Before"], ["after", "Condition After"]] as const).map(([key, label]) => (
            <div className="field" key={key}><span>{label}</span><div className="row ratings">
              {[1, 2, 3, 4, 5].map((rating) => <button key={rating} type="button" aria-label={`${label}: ${rating} of 5`} aria-pressed={draft.details[key] === rating} data-filled={rating <= (draft.details[key] ?? 0)} onClick={() => changeDetails({ [key]: draft.details[key] === rating ? null : rating })}><Star /></button>)}
            </div></div>
          ))}
          <label className="field">Notes<textarea rows={3} value={draft.notes} onChange={(event) => changeDraft({ notes: event.target.value })} /></label>
          <div className="field"><span>Practice Sequence</span>
            {draft.details.sequence.length > 0 && <ol className="sequence">
              {draft.details.sequence.map((pose, index, sequence) => <li key={index}>
                <span>{pose}</span><div className="row">
                  <button type="button" aria-label={`Move ${pose} up`} disabled={index === 0} onClick={() => reorder(sequence, index, -1)}>↑</button>
                  <button type="button" aria-label={`Move ${pose} down`} disabled={index === sequence.length - 1} onClick={() => reorder(sequence, index, 1)}>↓</button>
                  <button type="button" aria-label={`Remove ${pose}`} onClick={() => changeDetails({ sequence: sequence.filter((_, i) => i !== index) })}>×</button>
                </div>
              </li>)}
            </ol>}
            <button type="button" onClick={() => setPicking("sequence")}>Add sequence pose</button>
          </div>
          <button className="primary" type="submit">{saving ? "Saving…" : existing ? "Update practice" : "Save practice"}</button>
          <button type="button" onClick={() => { setDraft(null); setError(""); }}>Cancel</button>
          {existing && <button type="button" className="quiet" onClick={() => {
            if (window.confirm("Delete this practice?")) void mutate(() => deleteLog(draft.id));
          }}>Delete practice</button>}
        </fieldset>
      </form>
    </> : <>
      <header><div className="brand">The Forrest Log</div><h1>Practice Log</h1></header>
      <button className="primary" type="button" disabled={!ready} onClick={() => setDraft({
        id: Array.from(crypto.getRandomValues(new Uint8Array(16)), (value) => value.toString(16).padStart(2, "0")).join(""),
        practice_date: filter || dateKey(new Date()), pose_name: "", notes: "", details: emptyDetails,
      })}>New Log</button>
      <Calendar selected={filter} dates={new Set(logs.map((log) => log.practice_date))} onSelect={setFilter} />
      <section aria-labelledby="saved">
        <div className="row spread"><h2 id="saved">Saved practices</h2>{filter && <button type="button" onClick={() => setFilter("")}>All dates</button>}</div>
        {ready && saved.length === 0 && <p>No practices {filter ? "for this date." : "yet."}</p>}
        {saved.map((log) => <article key={log.id}>
          <time dateTime={log.practice_date}>{log.practice_date}</time>
          <h3>{log.details.theme || log.pose_name || "Practice"}</h3>
          {log.details.theme && log.pose_name && <p>Peak · {log.pose_name}</p>}
          {log.details.props.length > 0 && <ul className="saved-props row" aria-label="Props">
            {PROP_ORDER.filter((id) => log.details.props.includes(PROP_LABELS[id])).map((id) => (
              <li key={id}><PropSvg prop={id} /><span>{PROP_LABELS[id]}</span></li>
            ))}
          </ul>}
          {(log.details.before !== null || log.details.after !== null) && <p>Condition · {log.details.before ?? "—"} → {log.details.after ?? "—"}</p>}
          {log.notes && <p>{log.notes}</p>}
          {log.details.sequence.length > 0 && <ol>{log.details.sequence.map((pose, i) => <li key={i}>{pose}</li>)}</ol>}
          <button type="button" onClick={() => setDraft(log)}>Edit log<span className="sr-only"> {log.details.theme || log.pose_name || log.practice_date}</span></button>
        </article>)}
      </section>
    </>}
  </main>;
}

createRoot(document.getElementById("root")!).render(<App />);
