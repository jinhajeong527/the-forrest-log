import { useEffect, useRef, useState, type FormEvent } from "react";
import { closestCenter, DndContext, KeyboardSensor, MouseSensor, TouchSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, horizontalListSortingStrategy, SortableContext, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { createRoot } from "react-dom/client";
import { deleteLog, emptyDetails, loadLogs, saveLog, type PracticeDetails, type PracticeLog } from "./database";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/400-italic.css";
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

function CalendarArrow({ direction }: { direction: "previous" | "next" }) {
  return <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d={direction === "previous" ? "m10 4-4 4 4 4" : "m6 4 4 4-4 4"} />
  </svg>;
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
      <div className="calendar-nav">
        <button type="button" aria-label="Previous month" onClick={() => setMonth(new Date(year, index - 1, 1))}><CalendarArrow direction="previous" /></button>
        <strong>{month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</strong>
        <button type="button" aria-label="Next month" onClick={() => setMonth(new Date(year, index + 1, 1))}><CalendarArrow direction="next" /></button>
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
      <div className={onBack ? undefined : "library-header"}>
        <header>
          {onBack && <button type="button" className="quiet" onClick={onBack}>Back to log</button>}
          <h1>{title}</h1>
        </header>
        <nav className="category-filters" aria-label="Filter by category">
          <button type="button" aria-pressed={!category} onClick={() => setCategory("")}>All</button>
          {categories.map((name) => (
            <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(name)}>
              {name.toLowerCase().split("_").map((word) => word[0].toUpperCase() + word.slice(1)).join(" ")}
            </button>
          ))}
        </nav>
        <div className="pose-search-row">
          <label className="pose-search">
            <span className="sr-only">Search poses</span>
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            <input type="search" placeholder="Search poses..." value={search} onChange={(event) => setSearch(event.target.value)} />
          </label>
        </div>
      </div>
      {matches.length === 0 && <p>No poses found.</p>}
      <ul className={onBack ? "pose-grid" : "pose-grid library-grid"}>
        {matches.map((pose) => <li key={pose.name}><button type="button" className="pose" onClick={() => onSelect(pose)}>
          <span className="pose-image">
            {pose.image && <img src={`/pose-images/${pose.image}`} alt="" loading="lazy" />}
          </span>
          <span className="pose-label"><span title={pose.name}>{pose.name}</span></span>
        </button></li>)}
      </ul>
    </>
  );
}

function CardThumbnail({ image }: { image?: string | null }) {
  return <span className="form-card-thumbnail" aria-hidden="true">
    {image
      ? <img src={`/pose-images/${image}`} alt="" width="32" height="44" />
      : <svg width="18" height="22" viewBox="0 0 18 22" fill="none" stroke="currentColor" strokeLinecap="round">
          <path d="M4 6V4h2m6 0h2v2m0 10v2h-2m-6 0H4v-2M6.5 11h5M9 8.5v5" />
        </svg>}
  </span>;
}

function SequenceCard({ id, name, image, index, onRemove }: {
  id: number;
  name: string;
  image: string | null | undefined;
  index: number;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id });
  return <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} data-dragging={isDragging}>
    <button type="button" className="sequence-card-drag" ref={setActivatorNodeRef}
      {...attributes} {...listeners} aria-label={`Reorder ${name}, position ${index + 1}`}>
      {image && <img src={`/pose-images/${image}`} alt="" width="52" height="69" draggable={false} />}
      <span className="sequence-name">{name}</span>
    </button>
    <button type="button" className="sequence-remove" aria-label={`Remove ${name}, position ${index + 1}`} onClick={onRemove}>×</button>
  </li>;
}

function SequenceEditor({ poses, initial, onCancel, onSave }: {
  poses: Pose[];
  initial: string[];
  onCancel: () => void;
  onSave: (sequence: string[]) => void;
}) {
  const [sequence, setSequence] = useState(() => initial.map((name, index) => ({ id: index, name })));
  const nextId = useRef(initial.length);
  const byName = new Map(poses.map((pose) => [pose.name, pose]));
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 7 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  return <div className="sequence-editor">
    <div className="sequence-catalog">
      <PoseCatalog poses={poses} title="Build Sequence" onBack={onCancel}
        onSelect={(pose) => {
          const item = { id: nextId.current++, name: pose.name };
          setSequence((current) => [...current, item]);
        }} />
    </div>
    <section className="sequence-tray" aria-label="Selected poses">
      <h2>Sequence</h2>
      {sequence.length === 0 && <p>Choose a card to add a pose.</p>}
      {sequence.length > 0 && (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={({ active, over }) => {
          if (!over || active.id === over.id) return;
          setSequence((current) => arrayMove(
            current,
            current.findIndex(({ id }) => id === active.id),
            current.findIndex(({ id }) => id === over.id),
          ));
        }}>
          <SortableContext items={sequence.map(({ id }) => id)} strategy={horizontalListSortingStrategy}>
            <ol className="sequence-cards">
              {sequence.map(({ id, name }, index) => (
                <SequenceCard key={id} id={id} name={name} image={byName.get(name)?.image} index={index}
                  onRemove={() => setSequence((current) => current.filter((item) => item.id !== id))} />
              ))}
            </ol>
          </SortableContext>
        </DndContext>
      )}
      <button type="button" className="primary" onClick={() => onSave(sequence.map(({ name }) => name))}>Save Sequence</button>
    </section>
  </div>;
}

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "long", day: "numeric", year: "numeric", timeZone: "UTC",
});

function LogDetail({ log, poses, onBack, onEdit }: {
  log: PracticeLog;
  poses: Pose[];
  onBack: () => void;
  onEdit: () => void;
}) {
  const { details } = log;
  const images = new Map(poses.map(({ name, image }) => [name, image]));
  const peakImage = images.get(log.pose_name);
  return <>
    <div className="row spread"><button type="button" className="quiet" onClick={onBack}>Back to logs</button><button type="button" onClick={onEdit}>Edit</button></div>
    <header className="log-detail-header">
      <h1><time dateTime={log.practice_date}>{dateFormat.format(new Date(log.practice_date))}</time></h1>
      {details.theme && <p>{details.theme}</p>}
    </header>
    {log.pose_name && <section className="detail-peak"><h2>Peak Pose</h2>
      {peakImage && <img src={`/pose-images/${peakImage}`} alt="" width="110" height="147" />}
      <p>{log.pose_name}</p>
    </section>}
    {details.props.length > 0 && <section><h2>Props</h2><ul className="saved-props row">
      {PROP_ORDER.filter((id) => details.props.includes(PROP_LABELS[id])).map((id) => (
        <li key={id}><PropSvg prop={id} /><span>{PROP_LABELS[id]}</span></li>
      ))}
    </ul></section>}
    <div className="row condition-summary">
      {([["Condition Before", details.before], ["Condition After", details.after]] as const).map(([label, value]) => value !== null && (
        <section key={label}><h2>{label}</h2><div className="row detail-stars" role="img" aria-label={`${value} of 5 stars`}>
          {[1, 2, 3, 4, 5].map((rating) => <span key={rating} data-filled={rating <= value}><Star /></span>)}
        </div></section>
      ))}
    </div>
    {log.notes && <section><h2>Notes</h2><p className="detail-notes">{log.notes}</p></section>}
    {details.sequence.length > 0 && <section><h2>Sequence</h2><ol className="sequence-cards detail-sequence">
      {details.sequence.map((pose, index) => {
        const image = images.get(pose);
        return <li key={index}>
          {image && <img src={`/pose-images/${image}`} alt="" width="52" height="69" />}
          <span className="sequence-name">{pose}</span>
        </li>;
      })}
    </ol></section>}
  </>;
}

function App() {
  const [poses, setPoses] = useState<Pose[]>([]);
  const [logs, setLogs] = useState<PracticeLog[]>([]);
  const [filter, setFilter] = useState("");
  const [activeLogId, setActiveLogId] = useState<string | null>(null);
  const [draft, setDraft] = useState<PracticeLog | null>(null);
  const [picking, setPicking] = useState<"peak" | "sequence" | null>(null);
  const [library, setLibrary] = useState(false);
  const [preview, setPreview] = useState<Pose | null>(null);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const deleteDialog = useRef<HTMLDialogElement>(null);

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

  const activeLog = logs.find((log) => log.id === activeLogId);
  const images = new Map(poses.map(({ name, image }) => [name, image]));
  const saved = filter ? logs.filter((log) => log.practice_date === filter) : logs;
  const existing = draft && logs.find((log) => log.id === draft.id);

  return <main>
    {!draft && !activeLog && <nav aria-label="Main navigation" className="mobile-nav">
      <button type="button" aria-current={!library ? "page" : undefined} onClick={() => { setLibrary(false); setPreview(null); }}>Practice Log</button>
      <button type="button" aria-current={library ? "page" : undefined} onClick={() => setLibrary(true)}>Pose Library</button>
    </nav>}
    {error && <p role="alert">{error}</p>}
    {picking === "sequence" && draft ? <SequenceEditor poses={poses} initial={draft.details.sequence}
      onCancel={() => setPicking(null)} onSave={(sequence) => { changeDetails({ sequence }); setPicking(null); }} />
      : picking === "peak" ? <PoseCatalog poses={poses} title="Choose a peak pose" onBack={() => setPicking(null)} onSelect={(pose) => {
        changeDraft({ pose_name: pose.name });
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
          <div className="field"><span>Peak Pose</span>
            <button type="button" className="form-pose-action" onClick={() => setPicking("peak")}>
              <CardThumbnail image={images.get(draft.pose_name)} />
              <span><strong>{draft.pose_name || "Choose a pose"}</strong>
                {draft.pose_name && <small>Change pose</small>}
              </span>
            </button>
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
            <button type="button" className="form-pose-action" onClick={() => setPicking("sequence")}>
              <span className="sequence-thumbnails" aria-hidden="true">
                <CardThumbnail image={images.get(draft.details.sequence[0])} />
                <CardThumbnail image={images.get(draft.details.sequence[1])} />
                <CardThumbnail />
              </span>
              <span>
                <strong>{draft.details.sequence.length ? "Edit sequence" : "Add poses"}</strong>
                <small>{draft.details.sequence.length
                  ? `${draft.details.sequence.length} ${draft.details.sequence.length === 1 ? "pose" : "poses"} · Add or reorder poses`
                  : "Record multiple poses in order"}</small>
              </span>
            </button>
          </div>
          <button className="primary" type="submit">{saving ? "Saving…" : existing ? "Update practice" : "Save practice"}</button>
          <button type="button" onClick={() => { setDraft(null); setError(""); }}>Cancel</button>
          {existing && <button type="button" className="quiet" onClick={() => deleteDialog.current?.showModal()}>Delete practice</button>}
        </fieldset>
      </form>
      {existing && (
        <dialog ref={deleteDialog} className="delete-dialog" aria-labelledby="delete-title" aria-describedby="delete-description">
          <h2 id="delete-title">Delete practice?</h2>
          <p id="delete-description">
            The practice log for <strong>{dateFormat.format(new Date(existing.practice_date))}</strong>
            {existing.details.theme.trim() && <> · <strong>{existing.details.theme.trim()}</strong></>} will be permanently deleted.
          </p>
          <form method="dialog" className="row delete-actions">
            <button type="submit" autoFocus>Cancel</button>
            <button type="button" className="primary" onClick={() => {
              deleteDialog.current?.close();
              void mutate(() => deleteLog(draft.id));
            }}>Delete</button>
          </form>
        </dialog>
      )}
    </> : activeLog ? <LogDetail log={activeLog} poses={poses} onBack={() => setActiveLogId(null)} onEdit={() => setDraft(activeLog)} /> : <>
      <header><div className="brand">The Forrest Log</div><h1>Practice Log</h1></header>
      <button className="primary new-log" type="button" disabled={!ready} onClick={() => setDraft({
        id: Array.from(crypto.getRandomValues(new Uint8Array(16)), (value) => value.toString(16).padStart(2, "0")).join(""),
        practice_date: filter || dateKey(new Date()), pose_name: "", notes: "", details: emptyDetails,
      })}><span aria-hidden="true">+</span> New Log</button>
      <Calendar selected={filter} dates={new Set(logs.map((log) => log.practice_date))} onSelect={setFilter} />
      <section aria-labelledby="saved">
        <div className="saved-header">
          <h2 id="saved">Saved practices</h2>
          {filter && <button type="button" className="clear-date" onClick={() => setFilter("")}>All dates</button>}
        </div>
        {ready && saved.length === 0 && <p>No practices {filter ? "for this date." : "yet."}</p>}
        {saved.map((log) => <article className="log-row" key={log.id}>
          <button type="button" onClick={() => setActiveLogId(log.id)}>
            <time dateTime={log.practice_date}>{dateFormat.format(new Date(log.practice_date))}</time>
            {log.details.theme && <span>{log.details.theme}</span>}
            {log.pose_name && <span className="log-peak">Peak · {log.pose_name}</span>}
          </button>
        </article>)}
      </section>
    </>}
  </main>;
}

createRoot(document.getElementById("root")!).render(<App />);
