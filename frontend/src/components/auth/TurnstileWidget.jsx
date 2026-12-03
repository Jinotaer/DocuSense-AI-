import { useEffect, useRef } from 'react'
import { useAuth } from '@/context/AuthContext'

export const TURNSTILE_SITE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY || '').trim()
export const isTurnstileConfigured = Boolean(TURNSTILE_SITE_KEY)

const SCRIPT_ID = 'cf-turnstile-script'
const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

function loadTurnstileScript() {
  return new Promise((resolve, reject) => {
    if (window.turnstile) {
      resolve(window.turnstile)
      return
    }

    let script = document.getElementById(SCRIPT_ID)
    if (!script) {
      script = document.createElement('script')
      script.id = SCRIPT_ID
      script.src = SCRIPT_SRC
      script.async = true
      script.defer = true
      document.head.appendChild(script)
    }

    const onLoad = () => {
      if (window.turnstile) {
        resolve(window.turnstile)
      } else {
        reject(new Error('Cloudflare Turnstile failed to initialize.'))
      }
    }
    const onError = () => reject(new Error('Failed to load Cloudflare Turnstile script.'))

    script.addEventListener('load', onLoad, { once: true })
    script.addEventListener('error', onError, { once: true })
  })
}

export function TurnstileWidget({ onVerify, onExpire, onError, resetKey = 0, action }) {
  const { theme } = useAuth()
  const containerRef = useRef(null)
  const widgetIdRef = useRef(null)
  const callbacksRef = useRef({ onVerify, onExpire, onError })

  callbacksRef.current = { onVerify, onExpire, onError }

  useEffect(() => {
    if (!isTurnstileConfigured || !containerRef.current) return

    let cancelled = false

    loadTurnstileScript()
      .then((turnstile) => {
        if (cancelled || !containerRef.current) return

        if (widgetIdRef.current !== null) {
          try {
            turnstile.remove(widgetIdRef.current)
          } catch {
            // ignore cleanup error
          }
          widgetIdRef.current = null
        }

        widgetIdRef.current = turnstile.render(containerRef.current, {
          sitekey: TURNSTILE_SITE_KEY,
          theme: theme === 'dark' ? 'dark' : 'light',
          size: 'flexible',
          action: action || undefined,
          callback: (token) => callbacksRef.current.onVerify?.(token),
          'expired-callback': () => {
            callbacksRef.current.onVerify?.('')
            callbacksRef.current.onExpire?.()
          },
          'error-callback': () => {
            callbacksRef.current.onVerify?.('')
            callbacksRef.current.onError?.()
          },
        })
      })
      .catch(() => {
        if (!cancelled) {
          callbacksRef.current.onError?.()
        }
      })

    return () => {
      cancelled = true
      if (widgetIdRef.current !== null && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current)
        } catch {
          // ignore cleanup error
        }
        widgetIdRef.current = null
      }
    }
  }, [theme, action])

  useEffect(() => {
    if (resetKey > 0 && widgetIdRef.current !== null && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current)
      } catch {
        // ignore reset error
      }
    }
  }, [resetKey])

  if (!isTurnstileConfigured) return null

  return (
    <div className="w-full overflow-hidden">
      <div ref={containerRef} className="w-full" />
    </div>
  )
}
