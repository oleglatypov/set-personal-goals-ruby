// src/components/GoalsTable.jsx
import { useState } from "react";
import StarRating from "./StarRating";
import { updateGoalRating } from "../api";
import { useToast } from "../ToastContext";

function centsToUsd(cents) {
  return cents == null ? "-" : `$${(cents / 100).toFixed(2)}`;
}
async function confirmThen(fn, msg) {
  if (window.confirm(msg)) await fn();
}

export default function GoalsTable({
  goals,
  onArchive,
  onUnarchive,
  onForecast,
  // optional: parent can force-refresh after rating save
  onRatingSaved, // (goal) => void
}) {
  const { show } = useToast();
  const [busyId, setBusyId] = useState(null);

  if (!goals.length) return <p className="text-gray-500">No goals found.</p>;

  async function handleRate(goal, newRating) {
    setBusyId(goal.id);
    try {
      const updated = await updateGoalRating(goal.id, newRating); // returns { id, rating, ... }
      onRatingSaved?.(updated); // tell parent to replace this row
      show("Rating saved");
    } catch (e) {
      show(e.message || "Failed to update rating");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <table className="table">
      <thead>
        <tr>
          <th className="th">Name</th>
          <th className="th">Target</th>
          <th className="th">Rating</th>
          <th className="th">Archived</th>
          <th className="th">Categories</th>
          <th className="th text-right pr-2">Actions</th>
        </tr>
      </thead>
      <tbody>
        {goals.map((g) => (
          <tr key={g.id}>
            <td className="td py-3">{g.name}</td>
            <td className="td">{centsToUsd(g.target_cents)}</td>

            {/* New: rating column */}
            <td className="td">
              <StarRating
                value={g.rating ?? 0}
                onChange={(v) => handleRate(g, v)}
                disabled={busyId === g.id}
              />
            </td>

            <td className="td">
              {g.archived_at ? new Date(g.archived_at).toLocaleString() : "—"}
            </td>
            <td className="td">
              {(g.goal_categories || []).map((c) => c.name).join(", ") || "—"}
            </td>
            <td className="td text-right">
              {!g.archived_at ? (
                <button
                  className="btn mr-2"
                  onClick={() =>
                    confirmThen(() => onArchive(g.id), `Archive "${g.name}"?`)
                  }
                >
                  Archive
                </button>
              ) : (
                <button
                  className="btn-secondary mr-2"
                  onClick={() =>
                    confirmThen(
                      () => onUnarchive(g.id),
                      `Unarchive "${g.name}"?`
                    )
                  }
                >
                  Unarchive
                </button>
              )}
              <button className="btn" onClick={() => onForecast(g)}>
                Forecast
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
