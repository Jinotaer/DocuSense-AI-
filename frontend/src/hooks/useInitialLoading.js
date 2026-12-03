import { useEffect, useState } from 'react'

export function useInitialLoading(delayMs = 380) {
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), delayMs)
    return () => clearTimeout(timer)
  }, [delayMs])

  return loading
}
