export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;

  function prev() { if (page > 1) onChange(page - 1); }
  function next() { if (page < totalPages) onChange(page + 1); }

  return (
    <div className="flex items-center justify-end gap-2 mt-3">
      <button className="btn" disabled={page === 1} onClick={prev}>Prev</button>
      <span className="text-sm">Page {page} / {totalPages}</span>
      <button className="btn" disabled={page === totalPages} onClick={next}>Next</button>
    </div>
  )
}
