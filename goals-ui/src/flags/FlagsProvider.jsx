import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const FlagsCtx = createContext({ flags: {}, get: () => false, ready: false })

export function FlagsProvider({ uid, children }) {
  const [flags, setFlags] = useState({})
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let alive = true
    const qs = uid ? `?uid=${encodeURIComponent(uid)}` : ''
    fetch(`/api/flags${qs}`)
      .then(r => r.json())
      .then(json => { if (alive) { setFlags(json.flags || {}); setReady(true) } })
      .catch(() => { if (alive) setReady(true) })
    return () => { alive = false }
  }, [uid])

  const api = useMemo(() => ({
    flags,
    ready,
    get: (key) => {
      const f = flags[key]
      if (!f) return false
      // By default, treat “enabled && rollout>0” as true on client.
      return !!f.enabled && f.rollout > 0
    }
  }), [flags, ready])

  return <FlagsCtx.Provider value={api}>{children}</FlagsCtx.Provider>
}

export function useFlag(key) {
  return useContext(FlagsCtx).get(key)
}

export function useFlagsReady() {
  return useContext(FlagsCtx).ready
}
