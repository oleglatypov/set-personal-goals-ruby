import { createContext, useContext, useState, useCallback } from 'react'

const ToastCtx = createContext(null)
export function useToast(){ return useContext(ToastCtx) }

export function ToastProvider({ children }) {
  const [msg, setMsg] = useState(null)
  const show = useCallback((text, ms=2000) => {
    setMsg(text)
    setTimeout(() => setMsg(null), ms)
  }, [])
  return (
    <ToastCtx.Provider value={{ show }}>
      {children}
      {msg && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-black text-white px-4 py-2 rounded-lg shadow">
          {msg}
        </div>
      )}
    </ToastCtx.Provider>
  )
}
