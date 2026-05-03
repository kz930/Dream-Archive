import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

type Clarity = "fragmented" | "blurry" | "clear" | "vivid" | "movie-like";
type Visibility = "private" | "friends" | "public";
type Tab = "record" | "archive" | "community" | "constellation" | "profile";
type DreamInput = {
  title: string;
  content: string;
  clarity: Clarity;
  emotions: string[];
  visibility: Visibility;
  allowContinuation: boolean;
};

type Dream = {
  id: string;
  authorId: string;
  title: string;
  content: string;
  summary: string;
  date: string;
  clarity: Clarity;
  emotions: string[];
  symbols: string[];
  places: string[];
  people: string[];
  themes: string[];
  tags: string[];
  visibility: Visibility;
  allowContinuation: boolean;
  likeCount: number;
  commentCount: number;
  continuationCount: number;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
};

type Comment = {
  id: string;
  dreamId: string;
  authorId: string;
  content: string;
  type: "comment" | "interpretation" | "similar-dream";
  createdAt: string;
};

type DreamContinuation = {
  id: string;
  originalDreamId: string;
  parentContinuationId?: string;
  authorId: string;
  title?: string;
  content: string;
  allowContinuation: boolean;
  likeCount: number;
  commentCount: number;
  createdAt: string;
  updatedAt: string;
};

const emotions = ["nostalgic", "strange", "peaceful", "anxious", "romantic", "lonely", "scary", "warm", "empty", "confusing", "surreal"];
const clarityLevels: Clarity[] = ["fragmented", "blurry", "clear", "vivid", "movie-like"];
const dreamTypes = ["school", "childhood", "chase", "flying", "ocean", "family", "empty mall", "liminal hallway", "apocalypse", "romance", "monster", "unknown city"];
const symbolSeeds = ["school", "rain", "hallway", "ocean", "train", "elevator", "staircase", "phone", "old friend", "empty mall", "blue light", "childhood home"];

const demoDreams: Dream[] = [
  {
    id: "DREAM_DEMO_01",
    authorId: "mira",
    title: "I Found a Train Station Under My Old School",
    content: "The lockers were humming. Under the gym floor, a blue train arrived with no conductor, only wet seats and a map of rooms I had forgotten.",
    summary: "A school opens into a hidden train station, mixing childhood memory with a strange journey.",
    date: "2026-04-26T03:17:00.000Z",
    clarity: "movie-like",
    emotions: ["nostalgic", "strange", "lonely"],
    symbols: ["school", "train", "blue light", "map"],
    places: ["school", "train station"],
    people: [],
    themes: ["memory", "transition", "hidden places"],
    tags: ["school", "train", "liminal", "blue-light"],
    visibility: "public",
    allowContinuation: true,
    likeCount: 142,
    commentCount: 18,
    continuationCount: 7,
    isFavorite: false,
    createdAt: "2026-04-26T10:17:00.000Z",
    updatedAt: "2026-04-26T10:17:00.000Z"
  },
  {
    id: "DREAM_DEMO_02",
    authorId: "noon-static",
    title: "The Mall Speakers Knew My Name",
    content: "Every store was closed, but the escalators kept moving. A voice from the ceiling gently asked me to return something I never bought.",
    summary: "An empty mall dream with a soft but unsettling call over the speakers.",
    date: "2026-04-19T05:42:00.000Z",
    clarity: "vivid",
    emotions: ["empty", "surreal", "anxious"],
    symbols: ["empty mall", "speaker", "escalator", "receipt"],
    places: ["mall"],
    people: [],
    themes: ["obligation", "recognition", "unresolved memory"],
    tags: ["empty-mall", "announcement", "liminal"],
    visibility: "public",
    allowContinuation: true,
    likeCount: 89,
    commentCount: 9,
    continuationCount: 3,
    isFavorite: false,
    createdAt: "2026-04-19T12:42:00.000Z",
    updatedAt: "2026-04-19T12:42:00.000Z"
  }
];

const storageKey = "dream-archive:v1";
const commentsKey = "dream-archive:comments:v1";
const continuationsKey = "dream-archive:continuations:v1";

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

function tokenize(content: string) {
  return content.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter(Boolean);
}

function analyzeDream(content: string, selectedEmotions: string[]) {
  const tokens = tokenize(content);
  const symbols = symbolSeeds.filter((symbol) => content.toLowerCase().includes(symbol));
  const places = ["school", "hallway", "mall", "ocean", "house", "city", "bedroom", "train station"].filter((place) =>
    content.toLowerCase().includes(place)
  );
  const inferredEmotions = emotions.filter((emotion) => content.toLowerCase().includes(emotion));
  const allEmotions = Array.from(new Set([...selectedEmotions, ...inferredEmotions])).slice(0, 4);
  const fallbackSymbol = tokens.find((token) => token.length > 5);
  const finalSymbols = symbols.length ? symbols : fallbackSymbol ? [fallbackSymbol] : ["fragment"];
  const themes = [
    content.includes("?") ? "uncertainty" : "",
    tokens.includes("lost") || tokens.includes("searching") || tokens.includes("find") ? "searching" : "",
    tokens.includes("back") || tokens.includes("again") ? "repetition" : "",
    places.length ? "memory of place" : ""
  ].filter(Boolean);
  const titleSymbol = finalSymbols[0].replace(/\b\w/g, (letter) => letter.toUpperCase());

  return {
    title: `The ${titleSymbol} Dream`,
    summary: `A ${allEmotions[0] ?? "strange"} dream fragment centered on ${finalSymbols.slice(0, 3).join(", ")}.`,
    emotions: allEmotions.length ? allEmotions : ["strange"],
    symbols: finalSymbols,
    places,
    people: ["mother", "friend", "teacher", "someone"].filter((person) => content.toLowerCase().includes(person)),
    themes: themes.length ? themes : ["memory", "dream logic"],
    tags: Array.from(new Set([...finalSymbols, ...places, ...dreamTypes.filter((type) => content.toLowerCase().includes(type))])).slice(0, 8)
  };
}

function makeId(prefix: string) {
  return `${prefix}_${Date.now().toString(36).toUpperCase()}`;
}

function App() {
  const [dreams, setDreams] = useState<Dream[]>(() => readStorage<Dream[]>(storageKey, []));
  const [comments, setComments] = useState<Comment[]>(() => readStorage<Comment[]>(commentsKey, []));
  const [continuations, setContinuations] = useState<DreamContinuation[]>(() => readStorage<DreamContinuation[]>(continuationsKey, []));
  const [tab, setTab] = useState<Tab>("record");
  const [selectedDreamId, setSelectedDreamId] = useState<string | null>(null);

  const allDreams = useMemo(() => [...dreams, ...demoDreams], [dreams]);
  const selectedDream = selectedDreamId ? allDreams.find((dream) => dream.id === selectedDreamId) ?? null : null;

  function commitDreams(nextDreams: Dream[]) {
    setDreams(nextDreams);
    writeStorage(storageKey, nextDreams);
  }

  function commitComments(nextComments: Comment[]) {
    setComments(nextComments);
    writeStorage(commentsKey, nextComments);
  }

  function commitContinuations(nextContinuations: DreamContinuation[]) {
    setContinuations(nextContinuations);
    writeStorage(continuationsKey, nextContinuations);
  }

  function saveDream(input: DreamInput) {
    const analysis = analyzeDream(input.content, input.emotions);
    const now = new Date().toISOString();
    const dream: Dream = {
      id: makeId("DREAM"),
      authorId: "you",
      title: input.title.trim() || analysis.title,
      content: input.content.trim(),
      summary: analysis.summary,
      date: now,
      clarity: input.clarity,
      emotions: analysis.emotions,
      symbols: analysis.symbols,
      places: analysis.places,
      people: analysis.people,
      themes: analysis.themes,
      tags: analysis.tags,
      visibility: input.visibility,
      allowContinuation: input.allowContinuation,
      likeCount: 0,
      commentCount: 0,
      continuationCount: 0,
      isFavorite: false,
      createdAt: now,
      updatedAt: now
    };
    commitDreams([dream, ...dreams]);
    setSelectedDreamId(dream.id);
    setTab("archive");
  }

  function updateDream(updated: Dream) {
    commitDreams(dreams.map((dream) => (dream.id === updated.id ? updated : dream)));
  }

  function deleteDream(id: string) {
    commitDreams(dreams.filter((dream) => dream.id !== id));
    setSelectedDreamId(null);
  }

  function addComment(dreamId: string, content: string, type: Comment["type"]) {
    const next = [{ id: makeId("COMMENT"), dreamId, authorId: "you", content, type, createdAt: new Date().toISOString() }, ...comments];
    commitComments(next);
  }

  function addContinuation(dreamId: string, content: string) {
    const now = new Date().toISOString();
    const continuation: DreamContinuation = {
      id: makeId("BRANCH"),
      originalDreamId: dreamId,
      authorId: "you",
      title: "A branch from the fog",
      content,
      allowContinuation: true,
      likeCount: 0,
      commentCount: 0,
      createdAt: now,
      updatedAt: now
    };
    commitContinuations([continuation, ...continuations]);
    commitDreams(dreams.map((dream) => (dream.id === dreamId ? { ...dream, continuationCount: dream.continuationCount + 1 } : dream)));
  }

  return (
    <main className={`app-shell ${tab === "archive" ? "archive-mode" : "blue-mode"}`}>
      <section className="phone-frame">
        <Header tab={tab} />
        {selectedDream ? (
          <DreamDetail
            dream={selectedDream}
            isOwnDream={selectedDream.authorId === "you"}
            comments={comments.filter((comment) => comment.dreamId === selectedDream.id)}
            continuations={continuations.filter((branch) => branch.originalDreamId === selectedDream.id)}
            onClose={() => setSelectedDreamId(null)}
            onUpdate={updateDream}
            onDelete={deleteDream}
            onComment={addComment}
            onContinue={addContinuation}
          />
        ) : (
          <>
            {tab === "record" && <RecordScreen onSave={saveDream} />}
            {tab === "archive" && <ArchiveScreen dreams={dreams} onOpen={setSelectedDreamId} onUpdate={updateDream} />}
            {tab === "community" && <CommunityScreen dreams={allDreams.filter((dream) => dream.visibility === "public")} onOpen={setSelectedDreamId} />}
            {tab === "constellation" && <ConstellationScreen dreams={allDreams} onOpen={setSelectedDreamId} />}
            {tab === "profile" && <ProfileScreen dreams={dreams} continuations={continuations} />}
          </>
        )}
        <BottomNav tab={tab} onTab={(nextTab) => { setSelectedDreamId(null); setTab(nextTab); }} />
      </section>
    </main>
  );
}

function Header({ tab }: { tab: Tab }) {
  return (
    <header className="topbar">
      <div>
        <p className="mono">REC {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
        <h1>{tab === "record" ? "Dream Archive" : tab[0].toUpperCase() + tab.slice(1)}</h1>
      </div>
      <div className="signal" aria-label="recording indicator" />
    </header>
  );
}

function RecordScreen({ onSave }: { onSave: (input: DreamInput) => void }) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [clarity, setClarity] = useState<Clarity>("blurry");
  const [selectedEmotions, setSelectedEmotions] = useState<string[]>(["strange"]);
  const [visibility, setVisibility] = useState<Visibility>("private");
  const [allowContinuation, setAllowContinuation] = useState(false);
  const [error, setError] = useState("");

  function toggleEmotion(emotion: string) {
    setSelectedEmotions((current) => (current.includes(emotion) ? current.filter((item) => item !== emotion) : [...current, emotion]));
  }

  function submit(fragmentOnly = false) {
    if (!content.trim()) {
      setError("Write one fragment before it fades.");
      return;
    }
    setError("");
    onSave({
      title: fragmentOnly ? "I remember a fragment" : title,
      content,
      clarity: fragmentOnly ? "fragmented" : clarity,
      emotions: selectedEmotions,
      visibility,
      allowContinuation: visibility === "public" && allowContinuation
    });
  }

  return (
    <section className="screen scroll">
      <div className="hero-copy">
        <p>Your dreams disappear fast.</p>
        <h2>Save them before they fade.</h2>
      </div>
      <label className="field">
        <span>Dream title</span>
        <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="The blue hallway loop" />
      </label>
      <label className="field">
        <span>Dream signal</span>
        <textarea value={content} onChange={(event) => setContent(event.target.value)} placeholder="school, rain, elevator, someone familiar but unknown..." />
      </label>
      <div className="control-row">
        <button className="ghost-button" onClick={() => submit(true)}>I Remember a Fragment</button>
        <button className="ghost-button" type="button" aria-label="voice recording unavailable">Voice</button>
      </div>
      <Selector label="Clarity" options={clarityLevels} value={clarity} onChange={(value) => setClarity(value as Clarity)} />
      <ChipGroup label="Mood" values={emotions} selected={selectedEmotions} onToggle={toggleEmotion} />
      <Selector label="Visibility" options={["private", "friends", "public"]} value={visibility} onChange={(value) => setVisibility(value as Visibility)} />
      <label className="toggle-row">
        <input type="checkbox" checked={allowContinuation} onChange={(event) => setAllowContinuation(event.target.checked)} disabled={visibility !== "public"} />
        <span>Allow Others to Continue</span>
      </label>
      {error && <p className="error">{error}</p>}
      <button className="primary-button" onClick={() => submit(false)}>Analyze and Save to Archive</button>
    </section>
  );
}

function ArchiveScreen({ dreams, onOpen, onUpdate }: { dreams: Dream[]; onOpen: (id: string) => void; onUpdate: (dream: Dream) => void }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const filtered = dreams.filter((dream) => {
    const matchesQuery = `${dream.title} ${dream.content} ${dream.tags.join(" ")}`.toLowerCase().includes(query.toLowerCase());
    const matchesFilter = filter === "all" || dream.emotions.includes(filter) || dream.visibility === filter || dream.clarity === filter;
    return matchesQuery && matchesFilter;
  });

  return (
    <section className="screen scroll paper">
      <input className="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search the archive" />
      <div className="chip-line">
        {["all", "private", "public", "vivid", "nostalgic", "anxious", "surreal"].map((item) => (
          <button key={item} className={filter === item ? "chip active" : "chip"} onClick={() => setFilter(item)}>{item}</button>
        ))}
      </div>
      {filtered.length === 0 ? (
        <Empty title="No dreams saved yet." body="The next time you wake up remembering one, store it here before it fades." />
      ) : (
        filtered.map((dream) => <DreamCard key={dream.id} dream={dream} onOpen={onOpen} onFavorite={() => onUpdate({ ...dream, isFavorite: !dream.isFavorite })} />)
      )}
    </section>
  );
}

function CommunityScreen({ dreams, onOpen }: { dreams: Dream[]; onOpen: (id: string) => void }) {
  const [query, setQuery] = useState("");
  const filtered = dreams.filter((dream) => `${dream.title} ${dream.tags.join(" ")}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <section className="screen scroll">
      <p className="mono">PUBLIC ARCHIVE / demo entries are marked by author</p>
      <input className="search dark" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by tag or keyword" />
      {filtered.length === 0 ? (
        <Empty title="The public archive is quiet." body="Be the first to release a dream into the fog." />
      ) : (
        filtered.map((dream) => <PublicDreamCard key={dream.id} dream={dream} onOpen={onOpen} />)
      )}
    </section>
  );
}

function ConstellationScreen({ dreams, onOpen }: { dreams: Dream[]; onOpen: (id: string) => void }) {
  const clusters = ["Empty School Dreams", "Endless Hallways", "Ocean and Childhood", "Blue Light Dreams"];
  return (
    <section className="screen scroll">
      <div className="constellation">
        {dreams.slice(0, 10).map((dream, index) => (
          <button
            key={dream.id}
            className="star-node"
            style={{ left: `${12 + ((index * 31) % 70)}%`, top: `${15 + ((index * 23) % 62)}%`, width: `${34 + Math.min(dream.likeCount, 120) / 8}px`, height: `${34 + Math.min(dream.likeCount, 120) / 8}px` }}
            onClick={() => onOpen(dream.id)}
            aria-label={dream.title}
          />
        ))}
        <span className="orbit one" />
        <span className="orbit two" />
      </div>
      <div className="cluster-grid">
        {clusters.map((cluster) => <article key={cluster} className="cluster-card"><span>{cluster}</span><b>{dreams.filter((dream) => dream.tags.join(" ").toLowerCase().includes(cluster.split(" ")[0].toLowerCase())).length || 1}</b></article>)}
      </div>
      {dreams.length === 0 && <Empty title="No matching dreams found yet." body="Some dreams take time to find their echoes." />}
    </section>
  );
}

function ProfileScreen({ dreams, continuations }: { dreams: Dream[]; continuations: DreamContinuation[] }) {
  const topEmotion = mostCommon(dreams.flatMap((dream) => dream.emotions)) ?? "strange";
  const topSymbols = dreams.flatMap((dream) => dream.symbols).slice(0, 5);
  return (
    <section className="screen scroll">
      <div className="profile-card">
        <div className="avatar">DA</div>
        <h2>@dreamer</h2>
        <p>Private memory archivist. Collector of blue hallways and impossible rooms.</p>
      </div>
      <div className="stats-grid">
        <Metric label="Dreams" value={dreams.length} />
        <Metric label="Streak" value={dreams.length ? 1 : 0} />
        <Metric label="Public" value={dreams.filter((dream) => dream.visibility === "public").length} />
        <Metric label="Branches" value={continuations.length} />
      </div>
      <article className="report-card">
        <p className="mono">MAY DREAM REPORT</p>
        <h3>{dreams.length ? `You recorded ${dreams.length} dreams.` : "No report yet."}</h3>
        <p>Your most common emotional color is {topEmotion}. {topSymbols.length ? `Recent symbols include ${topSymbols.join(", ")}.` : "Symbols will appear as you save dreams."}</p>
        <p className="disclaimer">Dream analysis is generated for reflection and creative exploration only. It is not a clinical or psychological diagnosis.</p>
      </article>
    </section>
  );
}

function DreamDetail(props: {
  dream: Dream;
  isOwnDream: boolean;
  comments: Comment[];
  continuations: DreamContinuation[];
  onClose: () => void;
  onUpdate: (dream: Dream) => void;
  onDelete: (id: string) => void;
  onComment: (dreamId: string, content: string, type: Comment["type"]) => void;
  onContinue: (dreamId: string, content: string) => void;
}) {
  const [comment, setComment] = useState("");
  const [branch, setBranch] = useState("");
  const dream = props.dream;
  const interpretation = `One possible reading is that ${dream.symbols[0] ?? "this dream image"} may be acting as a container for ${dream.themes[0] ?? "memory"}. This does not have a fixed meaning, but the repeated mood of ${dream.emotions.join(", ")} might be worth noticing.`;

  return (
    <section className="screen scroll detail">
      <button className="text-button" onClick={props.onClose}>Back</button>
      <p className="mono">{dream.id}.MP4 / {new Date(dream.date).toLocaleString()}</p>
      <h2>{dream.title}</h2>
      <p className="dream-body">{dream.content}</p>
      <div className="chip-line">{dream.emotions.concat(dream.tags).map((tag) => <span className="tag" key={tag}>{tag}</span>)}</div>
      <article className="analysis-box">
        <h3>AI Dream Analysis</h3>
        <p>{dream.summary}</p>
        <p>{interpretation}</p>
        <div className="mini-columns">
          <span>Symbols: {dream.symbols.join(", ")}</span>
          <span>Themes: {dream.themes.join(", ")}</span>
          <span>Places: {dream.places.join(", ") || "unknown"}</span>
        </div>
      </article>
      {props.isOwnDream && (
        <div className="control-row">
          <button className="ghost-button" onClick={() => props.onUpdate({ ...dream, visibility: dream.visibility === "public" ? "private" : "public", updatedAt: new Date().toISOString() })}>{dream.visibility === "public" ? "Make Private" : "Release Publicly"}</button>
          <button className="ghost-button" onClick={() => props.onUpdate({ ...dream, isFavorite: !dream.isFavorite })}>{dream.isFavorite ? "Unfavorite" : "Favorite"}</button>
          <button className="danger-button" onClick={() => props.onDelete(dream.id)}>Delete</button>
        </div>
      )}
      <CommentBox value={comment} onChange={setComment} placeholder="Leave a comment or interpretation" onSubmit={() => { if (comment.trim()) { props.onComment(dream.id, comment, "interpretation"); setComment(""); } }} />
      {dream.allowContinuation && <CommentBox value={branch} onChange={setBranch} placeholder="Continue this dream as a branch" onSubmit={() => { if (branch.trim()) { props.onContinue(dream.id, branch); setBranch(""); } }} button="Open Dream Branch" />}
      <h3>Branches</h3>
      {props.continuations.length ? props.continuations.map((item) => <article className="branch-card" key={item.id}><b>{item.title}</b><p>{item.content}</p></article>) : <p className="muted">No continuations yet.</p>}
      <h3>Comments</h3>
      {props.comments.length ? props.comments.map((item) => <article className="comment-card" key={item.id}><p>{item.content}</p><span>{item.type}</span></article>) : <p className="muted">No comments yet.</p>}
    </section>
  );
}

function DreamCard({ dream, onOpen, onFavorite }: { dream: Dream; onOpen: (id: string) => void; onFavorite: () => void }) {
  return (
    <article className="dream-card file-card">
      <button className="favorite" onClick={onFavorite}>{dream.isFavorite ? "Saved" : "Save"}</button>
      <button className="card-main" onClick={() => onOpen(dream.id)}>
        <p className="mono">{dream.id}</p>
        <h3>{dream.title}</h3>
        <p>{dream.summary}</p>
        <span>{dream.clarity} / {dream.visibility}</span>
      </button>
    </article>
  );
}

function PublicDreamCard({ dream, onOpen }: { dream: Dream; onOpen: (id: string) => void }) {
  return (
    <article className="dream-card public-card" onClick={() => onOpen(dream.id)}>
      <p className="mono">{dream.authorId === "you" ? "YOUR PUBLIC DREAM" : `DEMO DREAMER / ${dream.authorId}`}</p>
      <h3>{dream.title}</h3>
      <p>{dream.summary}</p>
      <div className="chip-line">{dream.emotions.map((tag) => <span className="tag" key={tag}>{tag}</span>)}</div>
      <footer>{dream.likeCount} likes · {dream.commentCount} comments · {dream.continuationCount} branches · {dream.allowContinuation ? "Continuation allowed" : "Locked"}</footer>
    </article>
  );
}

function Selector({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (value: string) => void }) {
  return (
    <div className="selector">
      <span>{label}</span>
      <div>
        {options.map((option) => <button key={option} className={value === option ? "seg active" : "seg"} onClick={() => onChange(option)}>{option}</button>)}
      </div>
    </div>
  );
}

function ChipGroup({ label, values, selected, onToggle }: { label: string; values: string[]; selected: string[]; onToggle: (value: string) => void }) {
  return (
    <div className="selector">
      <span>{label}</span>
      <div className="chip-line">
        {values.map((value) => <button key={value} className={selected.includes(value) ? "chip active" : "chip"} onClick={() => onToggle(value)}>{value}</button>)}
      </div>
    </div>
  );
}

function CommentBox({ value, onChange, onSubmit, placeholder, button = "Add Comment" }: { value: string; onChange: (value: string) => void; onSubmit: () => void; placeholder: string; button?: string }) {
  return (
    <div className="comment-box">
      <textarea value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
      <button className="ghost-button" onClick={onSubmit}>{button}</button>
    </div>
  );
}

function BottomNav({ tab, onTab }: { tab: Tab; onTab: (tab: Tab) => void }) {
  const tabs: Tab[] = ["record", "archive", "community", "constellation", "profile"];
  return (
    <nav className="bottom-nav">
      {tabs.map((item) => <button key={item} className={tab === item ? "active" : ""} onClick={() => onTab(item)}>{item}</button>)}
    </nav>
  );
}

function Empty({ title, body }: { title: string; body: string }) {
  return <div className="empty"><h3>{title}</h3><p>{body}</p></div>;
}

function Metric({ label, value }: { label: string; value: number }) {
  return <article className="metric"><b>{value}</b><span>{label}</span></article>;
}

function mostCommon(values: string[]) {
  const counts = values.reduce<Record<string, number>>((acc, value) => ({ ...acc, [value]: (acc[value] ?? 0) + 1 }), {});
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
}

createRoot(document.getElementById("root")!).render(<App />);
