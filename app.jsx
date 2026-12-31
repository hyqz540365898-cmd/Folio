import React, {
  useState as state,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react";
import { createRoot } from "react-dom/client";
import {
  Search,
  House,
  Compass,
  LibraryBig,
  History,
  ChevronRight,
  ChevronLeft,
  Bookmark,
  BookOpen,
  X,
  Languages,
  Type,
  List,
  Check,
  Feather,
  ArrowRight,
  Flower2,
  Globe,
} from "lucide-react";
import { books, Cover } from "./books";
import { scenes } from "./text";
const langs = ["English", "简体中文", "العربية"],
  tabs = ["Home", "Discover", "Library"];
function App() {
  const [s, set] = state(
    () =>
      JSON.parse(localStorage.folio2 || "null") || {
        last: 0,
        pos: { 0: 1 },
        shelf: [1, 2, 3],
        marks: {},
        finished: [],
        lang: 0,
        size: 20,
        line: 1.65,
        theme: 0,
        time: 0,
      },
  );
  const save = (o) => set((a) => ({ ...a, ...o }));
  useEffect(() => {
    localStorage.folio2 = JSON.stringify(s);
  }, [s]);
  const [[p, i], page] = state(history.state || [0, s.last]),
    [sheet, setSheet] = state(""),
    [bar, controls] = state(false),
    [q, search] = state(""),
    [tag, filter] = state("All"),
    [more, expand] = state(false),
    [pick, choose] = state(0);
  const id = p === 0 ? s.last : i,
    b = books[id],
    [title, author, year, mood, , , desc] = b,
    l = s.lang,
    data = scenes[id],
    pos = s.pos[id] || 0,
    n = data.length,
    part = id === 0 && pos ? "Chapter 12" : "Opening",
    progress = Math.round((pos / n) * 100),
    saved = s.shelf.includes(id),
    read = p === 4;
  const trigger = useRef(null),
    panel = useRef(null);
  function modal(name) {
    if (name && !sheet) trigger.current = document.activeElement;
    setSheet(name);
  }
  useLayoutEffect(() => {
    if (sheet)
      panel.current.querySelector("button").focus({ preventScroll: true });
    else if (trigger.current) {
      trigger.current.focus({ preventScroll: true });
      trigger.current = null;
    }
  }, [sheet]);
  function trap(e) {
    if (e.key !== "Tab") return;
    const items = panel.current.querySelectorAll("button,input,summary"),
      first = items[0],
      last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
  function reset() {
    modal("");
    controls(false);
    expand(false);
    choose(0);
  }
  function go(x, j = id) {
    reset();
    history.pushState([x, j], "", "#" + [...tabs, "Book", "Read", "End"][x]);
    page([x, j]);
  }
  useEffect(() => {
    history.replaceState([p, i], "");
    onpopstate = (e) => {
      reset();
      page(e.state || [0, s.last]);
    };
    onkeydown = (e) => {
      if (e.key === "Escape") {
        modal("");
        if (!panel.current) controls(false);
      }
    };
  }, []);
  function move(k) {
    save({ pos: { ...s.pos, [id]: k }, last: id, time: Date.now() });
    modal("");
  }
  function start(skip = false) {
    if (
      !skip &&
      pos &&
      !s.off &&
      id === s.last &&
      Date.now() - s.time > 86400000
    )
      return modal("Recap");
    if (done) save({ finished: s.finished.filter((k) => k !== id) });
    move(pos);
    go(4);
  }
  const icon = (I, label, fn, on = false) => (
    <button
      className="icon"
      aria-pressed={I === Bookmark ? on : undefined}
      aria-label={label}
      onClick={fn}
    >
      <I size={22} fill={on ? "currentColor" : "none"} />
    </button>
  );
  const back = () =>
    icon(ChevronLeft, "Back", () =>
      history.length > 1 ? history.back() : go(0),
    );
  const shelf = (ids, grid = false) =>
    !ids.length ? (
      <p className="empty">
        {
          [
            "Save a book with the bookmark on its detail page.",
            "Open a book to start your reading list.",
            "Your completed excerpts will appear here.",
          ][pick]
        }
      </p>
    ) : (
      <div className={grid ? "grid" : "shelf"}>
        {ids.map((k) => (
          <button key={k} onClick={() => go(3, k)}>
            <Cover i={k} w="100%" />
            <strong>
              {!grid && k === 3 ? "Alice in Wonderland" : books[k][0]}
            </strong>
            <small>{books[k][1]}</small>
            {p === 1 && <span>{books[k][6]}</span>}
          </button>
        ))}
      </div>
    );
  const chips = (arr, val, fn) => (
    <div className="chips">
      {arr.map((v) => (
        <button
          key={v}
          aria-pressed={v === val}
          className={v === val ? "on" : ""}
          onClick={() => fn(v)}
        >
          {v}
        </button>
      ))}
    </div>
  );
  const language = (
    <button onClick={() => modal("Language")}>
      <Globe size={17} />
      {langs[l]} <ChevronRight size={16} />
    </button>
  );
  const changes = () =>
    save({ shelf: saved ? s.shelf.filter((k) => k !== id) : [id, ...s.shelf] });
  const results = books
    .map((_, k) => k)
    .filter(
      (k) =>
        (tag === "All" || books[k][3] === tag) &&
        books[k]
          .slice(0, 2)
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase().trim()),
    );
  const rec = [
    [1, 0, 0, 1, 3, 3],
    [2, 3, 4, 4, 2, 2],
    [5, 5, 5, 5, 5, 4],
  ][pick][id];
  const scroll = useRef(),
    done = s.finished.includes(id) && !pos;
  function jump(k) {
    let el = scroll.current;
    el.scrollTop = k ? el.querySelectorAll("p")[k].offsetTop - 70 : 0;
  }
  useLayoutEffect(() => {
    if (read) jump(pos);
  }, [p, i, l, s.size, s.line, s.sans]);
  function track(e) {
    let el = e.currentTarget,
      k = 0;
    el.querySelectorAll("p").forEach((a, j) => {
      if (a.offsetTop <= el.scrollTop + 90) k = j;
    });

    if (k !== pos) save({ pos: { ...s.pos, [id]: k }, time: Date.now() });
  }
  const mark = s.marks[id];
  const tool = (I, name) => (
    <button onClick={() => modal(name)}>
      <I />
      {name}
    </button>
  );
  return (
    <main className={read ? "theme" + s.theme : ""}>
      <section key={p + "-" + id} data-page={p} inert={!!sheet}>
        {p === 0 && (
          <>
            <header>
              <h1 className="brand">
                <Feather size={29} />
                Folio
              </h1>
              {icon(Search, "Search", () => {
                filter("All");
                search("");
                go(1);
              })}
            </header>

            <div className="feature">
              <button className="row" onClick={() => go(3)}>
                <Cover i={id} w="39%" />
                <div>
                  <small className="status">
                    {done ? "Recently finished" : "Now reading"}
                  </small>
                  <h2>{title}</h2>
                  <small>{author}</small>
                  <div className="meta">
                    {done ? (
                      "Excerpt completed"
                    ) : (
                      <>
                        {part}
                        <span>{progress}%</span>
                      </>
                    )}
                  </div>
                  <progress
                    aria-label="Reading progress"
                    value={done ? n : pos}
                    max={n}
                  />
                </div>
              </button>
              {pos > 0 && (
                <button
                  className="recap"
                  aria-label="The story so far"
                  onClick={() => modal("Recap")}
                >
                  <History size={19} />
                  <span>The story so far</span>
                  <ChevronRight size={18} />
                </button>
              )}
              <button className="primary" onClick={() => start()}>
                <BookOpen size={19} />
                {done ? "Read again" : "Continue reading"}
              </button>
            </div>
            <header>
              <h2>From your shelf</h2>
              <button onClick={() => go(2)}>
                See all <ChevronRight size={15} />
              </button>
            </header>
            {s.shelf.length ? (
              shelf(s.shelf.slice(0, 3))
            ) : (
              <button onClick={() => go(1)}>
                Find a book <ArrowRight />
              </button>
            )}
          </>
        )}
        {p === 1 && (
          <>
            <h1>Discover</h1>
            <label>
              <Search size={20} />
              <input
                aria-label="Search by title or author"
                placeholder="Search by title or author"
                value={q}
                onChange={(e) => search(e.target.value)}
              />
            </label>
            {chips(
              ["All", "Romance", "Family", "Adventure", "Surreal"],
              tag,
              filter,
            )}
            {!q && tag === "All" && (
              <button className="row pick" onClick={() => go(3, 2)}>
                <div>
                  <small>Featured adaptation</small>
                  <h2>The Great Gatsby</h2>
                  <em>{scenes[2][0][0]}</em>
                </div>
                <Cover i={2} w="36%" />
              </button>
            )}
            <h2>
              {q || tag !== "All"
                ? results.length + " results"
                : "Explore the classics"}
            </h2>
            {results.length ? (
              shelf(
                !q && tag === "All" ? results.filter((k) => k !== 2) : results,
                true,
              )
            ) : (
              <>
                <small>Try a different title, author or genre.</small>
                <button
                  onClick={() => {
                    search("");
                    filter("All");
                  }}
                >
                  Clear search and filters
                </button>
              </>
            )}
          </>
        )}
        {p === 2 && (
          <>
            <h1>Library</h1>
            {chips(
              ["Saved", "Reading", "Finished"],
              ["Saved", "Reading", "Finished"][pick],
              (v) => choose(["Saved", "Reading", "Finished"].indexOf(v)),
            )}
            {shelf(
              [
                s.shelf,
                Object.keys(s.pos)
                  .map(Number)
                  .filter((j) => !s.finished.includes(j)),
                s.finished,
              ][pick],
              true,
            )}
            <button onClick={() => go(1)}>
              Discover more <ArrowRight size={18} />
            </button>
          </>
        )}
        {p === 3 && (
          <>
            <header>
              {back()}
              {icon(
                Bookmark,
                saved ? "Remove from shelf" : "Save to shelf",
                changes,
                saved,
              )}
            </header>
            <div className="detail row" data-edition={id}>
              <Cover i={id} w="136" />
              <div>
                <h1>{title}</h1>
                {author}
                <small>
                  {year} · {mood} · 1 min adaptation
                </small>
                {language}
              </div>
            </div>
            <h2>Read a sample</h2>
            <article lang={["en", "zh", "ar"][l]} dir={l === 2 ? "rtl" : "ltr"}>
              {data.slice(0, more ? n : 2).map((a, k) => (
                <p key={k}>{a[l]}</p>
              ))}
            </article>
            <button onClick={() => expand(!more)}>
              {more ? "Show less" : "Expand sample"} <ChevronRight size={16} />
            </button>
            <h2>About this book</h2>
            <small>{desc}</small>
            <footer>
              <button className="primary" onClick={() => start()}>
                {done
                  ? "Read again"
                  : pos
                    ? "Continue reading"
                    : "Start reading"}
                <ArrowRight size={18} />
              </button>
            </footer>
          </>
        )}
        {read && (
          <>
            <article
              ref={scroll}
              className="reader"
              tabIndex={0}
              aria-label="Reading text"
              onKeyDown={(e) => {
                if (e.key === "Enter" && e.target === e.currentTarget)
                  controls(!bar);
              }}
              onScroll={track}
              onWheel={() => controls(false)}
              onTouchMove={() => controls(false)}
              onClick={() => controls(!bar)}
              style={{
                fontSize: s.size / 16 + "rem",
                lineHeight: s.line + (l === 0 ? 0 : 0.12),
                fontFamily: s.sans ? "Inter" : undefined,
              }}
              lang={["en", "zh", "ar"][l]}
              dir={l === 2 ? "rtl" : "ltr"}
            >
              <center>
                <small>{title} · Adaptation</small>
                <h1>{["An excerpt", "节选", "مقتطف"][l]}</h1>
              </center>
              {data.map((a, k) => (
                <React.Fragment key={k}>
                  {!id && k === 1 && (
                    <center>
                      <h2>
                        {["Chapter 12", "第十二章", "الفصل الثاني عشر"][l]}
                      </h2>
                    </center>
                  )}
                  <p>{a[l]}</p>
                </React.Fragment>
              ))}
              <button
                className="primary"
                onClick={(e) => {
                  e.stopPropagation();
                  save({
                    finished: [...new Set([...s.finished, id])],
                    pos: { ...s.pos, [id]: 0 },
                  });
                  go(5);
                }}
              >
                Finish excerpt <Check size={19} />
              </button>
            </article>
            {!bar ? (
              <button className="hint" onClick={() => controls(true)}>
                <span>
                  {part} · {progress}%
                </span>{" "}
                <span>Tap for controls</span>
              </button>
            ) : (
              <>
                <header className="top">
                  {back()}
                  <span>{title}</span>
                  {icon(
                    Bookmark,
                    "Bookmark",
                    () =>
                      save({
                        marks: { ...s.marks, [id]: mark === pos ? null : pos },
                      }),
                    mark === pos,
                  )}
                </header>
                <div className="tools">
                  <small>
                    {part} · Paragraph {pos + 1} of {n}
                  </small>
                  <input
                    aria-label="Progress"
                    type="range"
                    min="0"
                    max={n - 1}
                    value={pos}
                    onChange={(e) => {
                      move(+e.target.value);
                      jump(+e.target.value);
                    }}
                  />
                  <nav>
                    {tool(List, "Contents")}
                    {tool(Type, "Appearance")}
                    {tool(Languages, "Language")}
                    {tool(History, "Recap")}
                  </nav>
                </div>
              </>
            )}
          </>
        )}
        {p === 5 && (
          <div className="end" data-edition={rec}>
            <Flower2 size={54} />
            <h1>The End.</h1>
            <h2>{title}</h2>
            <small>{author} · Excerpt completed</small>
            <hr />
            <h2>What are you in the mood for?</h2>
            {chips(
              ["Tenderness", "Tension", "Escape"],
              ["Tenderness", "Tension", "Escape"][pick],
              (v) => choose(["Tenderness", "Tension", "Escape"].indexOf(v)),
            )}
            <button className="row" onClick={() => go(3, rec)}>
              <Cover i={rec} w="35%" />
              <div>
                <h2>{books[rec][0]}</h2>
                <small>{books[rec][1]}</small>
                <p>{books[rec][6]}</p>
              </div>
            </button>
            <button className="primary" onClick={() => go(3, rec)}>
              Explore this book <ArrowRight size={18} />
            </button>
            <button onClick={() => go(2)}>Back to library</button>
          </div>
        )}
      </section>
      {p < 3 && (
        <nav inert={!!sheet}>
          {tabs.map((v, k) => {
            const I = [House, Compass, LibraryBig][k];
            return (
              <button
                key={k}
                aria-current={p === k ? "page" : undefined}
                className={p === k ? "active" : ""}
                onClick={() => {
                  if (k === 1) {
                    filter("All");
                    search("");
                  }
                  go(k);
                }}
              >
                <I size={22} />
                {v}
              </button>
            );
          })}
        </nav>
      )}
      {sheet && (
        <div className="veil" onClick={() => modal("")}>
          <aside
            ref={panel}
            onKeyDown={trap}
            role="dialog"
            aria-modal="true"
            aria-label={sheet}
            onClick={(e) => e.stopPropagation()}
          >
            <header>
              <h2>{sheet === "Recap" ? "The story so far" : sheet}</h2>
              {icon(X, "Close", () => modal(""))}
            </header>
            {sheet === "Recap" && (
              <>
                <div className="summary-book">
                  <Cover i={id} w="46" />
                  <div>
                    <strong>{title}</strong>
                    <small>
                      {pos
                        ? "Through paragraph " + pos + " of " + n
                        : "Opening"}
                    </small>
                  </div>
                </div>
                <article
                  lang={["en", "zh", "ar"][l]}
                  dir={l === 2 ? "rtl" : "ltr"}
                >
                  {pos
                    ? data
                        .slice(0, pos)
                        .map((a) => a[l])
                        .join(" ")
                    : "You’re at the beginning. No earlier events to recap."}
                </article>
                {pos > 0 && !id && (
                  <details>
                    <summary>Who’s who</summary>Jane is Elizabeth’s elder
                    sister. Darcy is a friend of their host, Mr. Bingley.
                  </details>
                )}
                <button
                  className="primary"
                  onClick={() => (read ? reset() : start(true))}
                >
                  Continue reading <ArrowRight size={18} />
                </button>
                <button onClick={() => save({ off: !s.off })}>
                  {s.off
                    ? "Enable automatic recap"
                    : "Turn off automatic recap"}
                </button>
              </>
            )}
            {sheet === "Language" &&
              langs.map((v, k) => (
                <button
                  key={v}
                  onClick={() => {
                    save({ lang: k });
                    modal("");
                  }}
                >
                  {v}
                  {l === k && <Check />}
                </button>
              ))}
            {sheet === "Appearance" && (
              <>
                Text size · {s.size}px
                <input
                  aria-label="Text size"
                  type="range"
                  min="16"
                  max="30"
                  value={s.size}
                  onChange={(e) => save({ size: +e.target.value })}
                />
                Line spacing · {s.line}×
                <input
                  aria-label="Line spacing"
                  type="range"
                  min="1.4"
                  max="2.2"
                  step=".1"
                  value={s.line}
                  onChange={(e) => save({ line: +e.target.value })}
                />
                {chips(["Serif", "Sans"], s.sans ? "Sans" : "Serif", (v) =>
                  save({ sans: v === "Sans" }),
                )}
                {chips(
                  ["Paper", "White", "Night"],
                  ["Paper", "White", "Night"][s.theme],
                  (v) =>
                    save({ theme: ["Paper", "White", "Night"].indexOf(v) }),
                )}
              </>
            )}
            {sheet === "Contents" && (
              <>
                {data.map((_, k) => (
                  <button
                    key={k}
                    onClick={() => {
                      move(k);
                      jump(k);
                    }}
                  >
                    {!id && k === 1 ? "Chapter 12" : "Paragraph " + (k + 1)}
                    {mark === k && <Bookmark size={16} />}
                  </button>
                ))}
              </>
            )}
          </aside>
        </div>
      )}
    </main>
  );
}
createRoot(document.querySelector("#app")).render(<App />);
