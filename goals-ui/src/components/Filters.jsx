export default function Filters({
  status, setStatus,
  sort, setSort,
  tag, setTag,
  perPage, setPerPage
}) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="mr-1">
        <label className="block text-sm mb-1">Status</label>
        <select className="select" value={status} onChange={e => setStatus(e.target.value)}>
          <option value="active">Active</option>
          <option value="archived">Archived</option>
          <option value="all">All</option>
        </select>
      </div>

      <div className="mr-1">
        <label className="block text-sm mb-1">Sort</label>
        <select className="select" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="created_at">Created At</option>
          <option value="name">Name</option>
        </select>
      </div>

      <div className="mr-1">
        <label className="block text-sm mb-1">Tag</label>
        <input className="input" placeholder="e.g. travel" value={tag} onChange={e => setTag(e.target.value)} />
      </div>

      <div>
        <label className="block text-sm mb-1">Per Page</label>
        <select className="select" value={perPage} onChange={e => setPerPage(Number(e.target.value))}>
          <option>5</option>
          <option>10</option>
          <option>20</option>
        </select>
      </div>
    </div>
  )
}
