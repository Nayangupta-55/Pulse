"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// Lazy-loaded: the AI panel is not needed for the first paint.
const AiPanel = dynamic(() => import("./AiPanel"), {
  ssr: false,
  loading: () => <div className="panel" aria-busy="true">Loading AI helper…</div>,
});

type Task = { id: string; title: string; done: boolean };
const KEY = "pulse.tasks.v1";

export default function TaskBoard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [ready, setReady] = useState(false);
  const [title, setTitle] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setTasks(JSON.parse(raw) as Task[]);
    } catch {
      /* ignore corrupt storage */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(tasks));
  }, [tasks, ready]);

  const add = (t: string) => {
    const clean = t.trim();
    if (!clean) return;
    setTasks((prev) => [{ id: crypto.randomUUID(), title: clean, done: false }, ...prev]);
  };

  const done = tasks.filter((t) => t.done).length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  return (
    <>
      <section className="panel" aria-labelledby="tasks-title">
        <h2 id="tasks-title">Your tasks</h2>
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            add(title);
            setTitle("");
          }}
        >
          <label htmlFor="new-task" className="sr">New task</label>
          <input id="new-task" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} placeholder="Add a task" />
          <button className="btn">Add task</button>
        </form>

        <p className="meta" aria-live="polite">{done} of {tasks.length} done ({pct}%)</p>
        <div className="bar" role="progressbar" aria-label="Completion" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
          <div style={{ width: `${pct}%` }} />
        </div>

        {ready && tasks.length === 0 ? (
          <p className="note">No tasks yet. Add one above or ask the AI for steps.</p>
        ) : (
          <ul className="list">
            {tasks.map((t) => (
              <li key={t.id}>
                <label className="check">
                  <input
                    type="checkbox"
                    checked={t.done}
                    onChange={() => setTasks((p) => p.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))}
                  />
                  <span className={t.done ? "done" : ""}>{t.title}</span>
                </label>
                <button className="btn ghost" onClick={() => setTasks((p) => p.filter((x) => x.id !== t.id))} aria-label={`Delete ${t.title}`}>
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <AiPanel onAdd={add} />
    </>
  );
}
