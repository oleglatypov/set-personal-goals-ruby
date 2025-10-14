import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchGoals, archiveGoal, unarchiveGoal } from "./api";
import GoalsTable from "./components/GoalsTable";
import Filters from "./components/Filters";
import Pagination from "./components/Pagination";
import ForecastDialog from "./components/ForecastDialog";
import TransactionImport from "./components/TransactionImport";
import CreateGoal from "./components/CreateGoal";
import { useToast } from "./ToastContext";
import ExperimentalGoalsSidebar from './components/ExperimentalGoalsSidebar.jsx'
import { useFlag } from './flags/FlagsProvider.jsx'


export default function App() {
  const { show } = useToast();
  const [search, setSearch] = useSearchParams();
  // Use feature flag to control experimental sidebar
  const showSidebar = useFlag('new_goals_sidebar')

  // read from URL or use defaults
  const status = search.get("status") ?? "active"; // active | archived | ''
  const sort = search.get("sort") ?? "created_at"; // created_at | name
  const tag = search.get("tag") ?? "";
  const page = Number(search.get("page") ?? 1);
  const perPage = Number(search.get("per_page") ?? 10);

  // update helpers (write back to URL)
  const setStatus = (v) => setSearch(update({ status: v, page: 1 }));
  const setSort = (v) => setSearch(update({ sort: v, page: 1 }));
  const setTag = (v) => setSearch(update({ tag: v, page: 1 }));
  const setPage = (v) => setSearch(update({ page: v }));
  const setPerPage = (v) => setSearch(update({ per_page: v, page: 1 }));

  function update(patch) {
    // merge current params with changes
    const q = new URLSearchParams(search);
    Object.entries(patch).forEach(([k, v]) => {
      if (v === "" || v === null || v === undefined) q.delete(k);
      else q.set(k, String(v));
    });
    return q;
  }

  const filters = useMemo(
    () => ({ status, sort, page, perPage, tag }),
    [status, sort, page, perPage, tag]
  );

  // data
  const [goals, setGoals] = useState([]);
  const [meta, setMeta] = useState({
    page: 1,
    per_page: 10,
    total: 0,
    total_pages: 1,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [forecastGoal, setForecastGoal] = useState(null); // goal object

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      const data = await fetchGoals(filters);
      setGoals(data.data || []);
      setMeta(data.meta || {});
    } catch (e) {
      setError(e.message || "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, [filters]);

  async function handleArchive(id) {
    try {
      await archiveGoal(id);
      await refresh();
      show("Archived");
    } catch (e) {
      show(`Error: ${e.message}`);
    }
  }
  async function handleUnarchive(id) {
    try {
      await unarchiveGoal(id);
      await refresh();
      show("Unarchived");
    } catch (e) {
      show(`Error: ${e.message}`);
    }
  }

  return (
    <div className="container my-12">
      <h1 className="text-2xl font-bold mb-4">Goals Dashboard</h1>

      <div className="card mb-4">
        <h2 className="section-title">Create Goal</h2>
        <CreateGoal onCreated={refresh} />
      </div>

      <div className="card mb-4">
        <Filters
          status={status}
          setStatus={setStatus}
          sort={sort}
          setSort={setSort}
          tag={tag}
          setTag={setTag}
          perPage={perPage}
          setPerPage={setPerPage}
        />
      </div>

      <div className="card mb-4">
        {loading ? (
          <p>Loading…</p>
        ) : error ? (
          <p className="text-red-600">{error}</p>
        ) : (
          <GoalsTable
            goals={goals}
            onArchive={handleArchive}
            onUnarchive={handleUnarchive}
            onForecast={setForecastGoal}
            onRatingSaved={(updated) => {
              setGoals((prev) =>
                prev.map((g) =>
                  g.id === updated.id ? { ...g, rating: updated.rating } : g
                )
              );
            }}
          />
        )}

        <Pagination
          page={meta.page || 1}
          totalPages={meta.total_pages || 1}
          onChange={setPage}
        />
      </div>

      <div className="card">
        <h2 className="font-semibold mb-2">Import Transactions</h2>
        <TransactionImport />
      </div>

      {forecastGoal && (
        <ForecastDialog
          goal={forecastGoal}
          onClose={() => setForecastGoal(null)}
        />
      )}
      <h1>sfsdfsdf</h1>
      {showSidebar && <ExperimentalGoalsSidebar />}
    </div>
  );
}
