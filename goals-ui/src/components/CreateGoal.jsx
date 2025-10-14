// src/components/CreateGoal.jsx
import { useState } from "react";
import { createGoal } from "../api";
import { useToast } from "../ToastContext";

export default function CreateGoal({ onCreated }) {
  const [name, setName] = useState("");
  const [target, setTarget] = useState(""); // dollars input for UX
  const [tags, setTags] = useState(""); // comma-separated
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const { show } = useToast();

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setErr("");
    try {
      const target_cents = Math.round(parseFloat(target || "0") * 100);
      const tagsArr = tags
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      await createGoal({ name, target_cents, tags: tagsArr });
      show("Goal created");
      setName("");
      setTarget("");
      setTags("");
      onCreated?.();
    } catch (e) {
      setErr(typeof e === "string" ? e : e.message || "Failed to create");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className="block text-sm mb-1">Name</label>
          <input
            className="input w-full"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Target (USD)</label>
          <input
            className="input w-full"
            type="number"
            min="0"
            step="0.01"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Tags (comma-sep)</label>
          <input
            className="input w-full"
            placeholder="travel, safety"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
          />
        </div>
      </div>

      {err && <p className="text-red-600 text-sm">{err}</p>}

      <button className="btn mt-3" type="submit" disabled={loading}>
        {loading ? "Creating…" : "Create Goal"}
      </button>
    </form>
  );
}
