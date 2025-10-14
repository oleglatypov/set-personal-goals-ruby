import { useEffect, useState } from 'react'
import { fetchForecast } from '../api'

function centsToUsd(cents) {
  if (cents == null) return '-';
  return `$${(cents / 100).toFixed(2)}`
}

export default function ForecastDialog({ goal, onClose }) {
  const [rate, setRate] = useState(0.05)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState('')

  useEffect(() => {
    async function load() {
      setLoading(true); setErr('');
      try {
        const d = await fetchForecast(goal.id, rate);
        setData(d);
      } catch (e) {
        setErr(e.message || 'Failed to load forecast');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [goal.id, rate]);

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
      <div className="bg-white rounded shadow max-w-md w-full p-4">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-semibold text-lg">Forecast – {goal.name}</h3>
          <button className="btn" onClick={onClose}>Close</button>
        </div>

        <div className="mb-3">
          <label className="block text-sm mb-1">Annual Rate</label>
          <input
            className="input w-full"
            type="number" step="0.01" min="0"
            value={rate}
            onChange={e => setRate(Number(e.target.value))}
          />
        </div>

        {loading ? <p>Loading…</p> : err ? <p className="text-red-600">{err}</p> :
          data && (
            <div className="space-y-1">
              <p><strong>Principal:</strong> {centsToUsd(data.principal_cents)}</p>
              <p><strong>Forecast:</strong> {centsToUsd(data.forecast_cents)}</p>
              <p><strong>Rate:</strong> {(data.rate * 100).toFixed(2)}%</p>
              <p className="text-xs text-gray-500">Computed at: {new Date(data.computed_at).toLocaleString()}</p>
            </div>
          )
        }
      </div>
    </div>
  )
}
