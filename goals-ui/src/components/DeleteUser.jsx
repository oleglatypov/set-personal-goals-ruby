import { useState } from "react";
import { deleteUser } from "../api";
import { useToast } from "../ToastContext";

/**
 * Props:
 * - initialUserId?: string | number (optional prefill)
 * - onDeleted?: (id: string) => void (optional callback after success)
 */
export default function DeleteUser({ initialUserId = "", onDeleted }) {
  const [userId, setUserId] = useState(String(initialUserId ?? ""));
  const [loading, setLoading] = useState(false);
  const { show } = useToast();

  async function handleDelete(e) {
    e.preventDefault();

    const trimmed = userId.trim();
    if (!trimmed) {
      show("Please enter a user ID");
      return;
    }

    if (
      !window.confirm(
        "Are you sure you want to delete this user? This action cannot be undone."
      )
    ) {
      return;
    }

    setLoading(true);
    try {
      await deleteUser(trimmed); // calls API: DELETE /api/users/:id
      show("User deleted");
      onDeleted?.(trimmed);
      setUserId(""); // optional: clear the field
    } catch (e) {
      show(e?.message || "Failed to delete user");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card mt-6">
      <form onSubmit={handleDelete} className="space-y-3">
        <div>
          <label className="block text-sm mb-1">User ID</label>
          <input
            type="text"
            name="userId"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="input w-full"
            placeholder="e.g. 1"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn mt-2 btn-danger"
        >
          {loading ? "Deleting…" : "Delete User"}
        </button>
      </form>
    </div>
  );
}
