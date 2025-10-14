import { useState } from 'react'
import { createUser } from '../api'
import { useToast } from '../ToastContext'

export default function CreateUser({ onCreated }) {
  const [first, setFirst] = useState('')
  const [last,  setLast]  = useState('')
  const [email, setEmail] = useState('')
  const [pwd,   setPwd]   = useState('')
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState([])  // array of messages from server
  const { show } = useToast()

  function validateEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  }

  async function submit(e) {
    e.preventDefault()
    setErrors([])

    // quick client-side guardrails (optional)
    const clientErrors = []
    if (!first.trim()) clientErrors.push("First name can't be blank")
    if (!last.trim())  clientErrors.push("Last name can't be blank")
    if (!email.trim()) clientErrors.push("Email can't be blank")
    else if (!validateEmail(email)) clientErrors.push("Email is invalid")
    if (!pwd) clientErrors.push("Password can't be blank")
    else if (pwd.length < 8) clientErrors.push("Password is too short (minimum is 8 characters)")

    if (clientErrors.length) {
      setErrors(clientErrors)
      return
    }

    setLoading(true)
    try {
      const user = await createUser({
        first_name: first.trim(),
        last_name : last.trim(),
        email     : email.trim(),
        password  : pwd
      })

      show('User created')
      setFirst(''); setLast(''); setEmail(''); setPwd('')
      onCreated?.(user) // optional callback
    } catch (e) {
      // Expect server to return { error: [...] } or a text body
      try {
        const parsed = JSON.parse(e.message)
        if (Array.isArray(parsed.error)) setErrors(parsed.error)
        else if (typeof parsed.error === 'string') setErrors([parsed.error])
        else setErrors([e.message])
      } catch {
        // fallback: attempt to extract server error array from string
        const m = e.message.match(/\{.*\}/s)
        if (m) {
          try {
            const parsed = JSON.parse(m[0])
            if (Array.isArray(parsed.error)) setErrors(parsed.error)
            else if (typeof parsed.error === 'string') setErrors([parsed.error])
            else setErrors([e.message])
          } catch {
            setErrors([e.message])
          }
        } else {
          setErrors([e.message])
        }
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card mt-6" >
    <form onSubmit={submit} className="space-y-4 mt-6">
      {/* error summary */}
      {errors.length > 0 && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <p className="font-semibold mb-1">Please fix the following:</p>
          <ul className="list-disc pl-5">
            {errors.map((er, i) => <li key={i}>{er}</li>)}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-sm mb-1">First name</label>
          <input
            className="input w-full"
            value={first}
            onChange={e => setFirst(e.target.value)}
            required
            autoComplete="given-name"
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Last name</label>
          <input
            className="input w-full"
            value={last}
            onChange={e => setLast(e.target.value)}
            required
            autoComplete="family-name"
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Email</label>
          <input
            className="input w-full"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Password</label>
          <input
            className="input w-full"
            type="password"
            value={pwd}
            onChange={e => setPwd(e.target.value)}
            required
            minLength={8}
            autoComplete="new-password"
          />
          <p className="text-xs text-gray-500 mt-1">Minimum 8 characters.</p>
        </div>
      </div>

      <button className="btn mt-2" type="submit" disabled={loading}>
        {loading ? "Creating…" : "Create User"}
      </button>
    </form>
    </div>
  )
}
