import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { fetchUser } from '../api'
import CreateUser from '../components/CreateUser'
import DeleteUser from '../components/DeleteUser'

export default function Profile() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try { const u = await fetchUser(id); if (mounted) setData(u) }
      catch (e) { setErr(e.message || 'Failed to load user') }
      finally { if (mounted) setLoading(false) }
    })()
    return () => { mounted = false }
  }, [id])

  if (loading) return <div className="container my-12">Loading…</div>
  if (err)     return <div className="container my-12 text-red-600">{err}</div>
  if (!data)   return <div className="container my-12">No user</div>

  return (
    <div className="container my-12">
      <div className="card">
        <h1 className="text-2xl font-bold mb-3">Profile</h1>
        <p className="mb-1"><strong>Full name:</strong> {data.full_name}</p>
        <p className="mb-1"><strong>Email:</strong> {data.email}</p>
        <p className="text-xs text-gray-500">User ID: {data.id}</p>
      </div>
      <DeleteUser/>
      <CreateUser />
    </div>
  )
}
