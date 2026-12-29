import { useEffect, useRef, useState } from 'react'

// Message + show(msg) that auto-clears after `ms`. Render it with <Toast message={...} />.
export function useToast(ms = 2000) {
  const [message, setMessage] = useState('')
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])
  function show(m) {
    clearTimeout(timer.current)
    setMessage(m)
    timer.current = setTimeout(() => setMessage(''), ms)
  }
  return [message, show]
}
