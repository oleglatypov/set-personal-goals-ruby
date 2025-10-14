import { useState } from 'react'
import { importTransactions } from '../api'

export default function TransactionImport() {
  const [json, setJson] = useState(`[
  { "external_id": "abc123", "amount_cents": 5000, "posted_on": "2024-01-02" },
  { "external_id": "def456", "amount_cents": -1200, "posted_on": "2024-01-05" }
]`)
  const [key, setKey] = useState('import-demo-1')
  const [out, setOut] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit() {
    setLoading(true); setOut('');
    try {
      const transactions = JSON.parse(json);
      const res = await importTransactions(transactions, key);
      setOut(JSON.stringify(res, null, 2));
    } catch (e) {
      setOut(e.message || 'Import failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="mb-2">
        <label className="block text-sm mb-1">Idempotency-Key</label>
        <input className="input w-full" value={key} onChange={e => setKey(e.target.value)} />
      </div>
      <div className="mb-2">
        <label className="block text-sm mb-1">Transactions JSON</label>
        <textarea className="input w-full h-40" value={json} onChange={e => setJson(e.target.value)} />
      </div>
      <button className="btn" onClick={submit} disabled={loading}>
        {loading ? 'Importing…' : 'Import'}
      </button>
      {out && (
        <pre className="mt-3 bg-gray-100 p-2 rounded overflow-auto text-xs">{out}</pre>
      )}
    </div>
  )
}
