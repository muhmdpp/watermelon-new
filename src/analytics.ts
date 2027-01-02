/** Google Analytics: counts visits on the live site only, and never holds up the page */
const ID = 'G-FYWLRDSC41'
const LIVE_HOST = 'www.watermelonbranding.in'

const queue: unknown[] = []

/** Google's script only understands the raw `arguments` object, not an array */
function gtag(..._args: unknown[]) {
  // eslint-disable-next-line prefer-rest-params
  queue.push(arguments)
}

/** Someone got in touch. Never pass names, emails or message text here. */
export const trackContact = (method: 'whatsapp' | 'email' | 'form') => gtag('event', 'generate_lead', { method })

export function startAnalytics() {
  if (location.hostname !== LIVE_HOST) return
  ;(window as unknown as { dataLayer: unknown[] }).dataLayer = queue
  gtag('js', new Date())
  // Later page changes are counted by Analytics itself ("enhanced measurement")
  gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false })

  document.addEventListener('click', (e) => {
    const href = (e.target as Element).closest?.('a')?.getAttribute('href') ?? ''
    if (href.startsWith('https://wa.me/')) trackContact('whatsapp')
    else if (href.startsWith('mailto:')) trackContact('email')
  }, true)

  // Wait until the page has settled, or the visitor does something, whichever is first
  const signs = ['pointerdown', 'keydown', 'scroll'] as const
  let loaded = false
  const load = () => {
    if (loaded) return
    loaded = true
    signs.forEach((s) => removeEventListener(s, load))
    const script = document.createElement('script')
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${ID}`
    document.head.append(script)
  }
  const settle = () => setTimeout(load, 2500)
  signs.forEach((s) => addEventListener(s, load, { passive: true }))
  if (document.readyState === 'complete') settle()
  else addEventListener('load', settle, { once: true })
}
