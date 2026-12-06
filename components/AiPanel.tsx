"use client";

import { useState } from "react";

type Props = { onAdd: (title: string) => void };

export default function AiPanel({ onAdd }: Props) {
  const [goal, setGoal] = useState("");
  const [steps, setSteps] = useState<string[]>([]);
  const [source, setSource] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function suggest(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal }),
      });
      const data = (await res.json()) as { steps?: string[]; source?: string; error?: string };
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setSteps(data.steps ?? []);
      setSource(data.source ?? "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="panel" aria-labelledby="ai-title">
      <h2 id="ai-title">Get steps from AI</h2>
      <form onSubmit={suggest} className="row">
        <label htmlFor="goal" className="sr">Your goal</label>
        <input id="goal" value={goal} maxLength={200} onChange={(e) => setGoal(e.target.value)} placeholder="e.g. Launch my portfolio site" required />
        <button className="btn" disabled={loading}>{loading ? "Thinking…" : "Suggest steps"}</button>
      </form>
      <p role="status" className="err">{error}</p>
      {steps.length > 0 && (
        <>
          <ul className="list">
            {steps.map((s) => (
              <li key={s}>
                <span>{s}</span>
                <button className="btn ghost" onClick={() => onAdd(s)}>Add</button>
              </li>
            ))}
          </ul>
          {source === "fallback" && <p className="note">Showing starter steps. Add an AI key to get tailored ones.</p>}
        </>
      )}
    </section>
  );
}
