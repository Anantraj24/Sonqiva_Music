import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Download, GitFork, Menu, X } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Phone, screens } from './Phone'
import { app, faq, links, sections } from './site'
import { fallback, latestRelease, releaseLabel, releaseSize, type Release } from './release'

const Player = lazy(() => import('./Player'))
const releaseDetails = (release: Release) => `${releaseLabel(release)} · ${releaseSize(release)} · ${app.android}`

function DownloadLink({ release, small = false }: { release: Release; small?: boolean }) {
  return <a className={`download ${small ? 'download-small' : ''}`} href={release.url}><Download size={18} aria-hidden="true"/>Download APK</a>
}

function Brand() {
  return <a className="brand" href="#top"><img src={app.icon} width="36" height="36" alt=""/>{app.name}</a>
}

function Header({ release }: { release: Release }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 18)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])
  useEffect(() => {
    const media = matchMedia('(min-width: 901px)')
    const resize = () => { if (media.matches) dialog.current?.close() }
    media.addEventListener('change', resize)
    return () => media.removeEventListener('change', resize)
  }, [])
  return <header className={scrolled ? 'header scrolled' : 'header'}>
    <div className="wrap header-inner">
      <Brand/>
      <nav aria-label="Main navigation" className="desktop-nav">
        {sections.map(s => <a key={s.href} href={s.href}>{s.label}</a>)}
        <a href={links.repo}><GitFork size={17} aria-hidden="true"/>GitHub</a>
      </nav>
      <div className="header-actions"><DownloadLink release={release} small/>
        <button ref={trigger} className="icon-button menu-trigger" type="button" aria-label="Open menu" aria-expanded={open} aria-controls="mobile-menu" onClick={() => { dialog.current?.showModal(); setOpen(true) }}><Menu aria-hidden="true"/></button>
      </div>
    </div>
    <dialog ref={dialog} id="mobile-menu" aria-labelledby="menu-heading" onClose={() => { setOpen(false); trigger.current?.focus({ preventScroll: true }) }} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close() }}>
      <div className="menu-panel">
        <div><h2 id="menu-heading">Sonqiva Music</h2><button className="icon-button" autoFocus type="button" aria-label="Close menu" onClick={() => dialog.current?.close()}><X aria-hidden="true"/></button></div>
        <nav aria-label="Mobile navigation">
          {sections.map(s => <a key={s.href} href={s.href} onClick={() => dialog.current?.close()}>{s.label}</a>)}
          <a href={links.repo} onClick={() => dialog.current?.close()}>GitHub</a>
          <div onClick={() => dialog.current?.close()}><DownloadLink release={release}/></div>
        </nav>
      </div>
    </dialog>
  </header>
}

function Gallery() {
  const [index, setIndex] = useState(0)
  const start = useRef<{ x: number; y: number } | null>(null)
  const slide = screens[index] ?? screens[0]
  const move = (change: number) => setIndex(i => (i + change + screens.length) % screens.length)
  return <section id="screens" className="gallery" aria-labelledby="gallery-title"
    onKeyDown={e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault()
        move(e.key === 'ArrowLeft' ? -1 : 1)
      }
    }}>
    <div className="wrap gallery-layout">
      <div>
        <p className="kicker">A look inside</p>
        <h2 id="gallery-title">From library<br/>to late night.</h2>
        <p className="lede">Seven views of the Android app, illustrated from its interface with sample music.</p>
        <div className="gallery-tabs" aria-label="Select an illustrated screen">
          {screens.map((item, i) => <button key={item.title} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>{item.title}</button>)}
        </div>
        <div className="gallery-controls">
          <button type="button" className="icon-button" aria-label="Previous screen" onClick={() => move(-1)}><ChevronLeft aria-hidden="true"/></button>
          <button type="button" className="icon-button" aria-label="Next screen" onClick={() => move(1)}><ChevronRight aria-hidden="true"/></button>
          <span>{String(index + 1).padStart(2, '0')} / 07</span>
        </div>
      </div>
      <figure className="gallery-stage" tabIndex={0} aria-label="Illustrated Android screens. Use the left or right arrow key to browse."
        onTouchStart={e => { const t = e.touches[0]; start.current = t ? { x: t.clientX, y: t.clientY } : null }}
        onTouchCancel={() => { start.current = null }}
        onTouchEnd={e => {
          const t = e.changedTouches[0]; const origin = start.current; start.current = null
          if (t && origin && Math.abs(t.clientX - origin.x) > 55 && Math.abs(t.clientY - origin.y) < 55) move(t.clientX < origin.x ? 1 : -1)
        }}>
        <Phone key={slide.title} screen={slide.title}/>
        <figcaption aria-live="polite"><strong>{slide.title}</strong><span>{slide.description}</span></figcaption>
      </figure>
    </div>
  </section>
}

function Qr({ url }: { url: string }) {
  const [image, setImage] = useState<{ url: string; data: string }>()
  useEffect(() => {
    if (url === fallback.url) return
    let active = true
    void import('qrcode').then(({ default: qr }) => qr.toDataURL(url, { margin: 4, width: 216, errorCorrectionLevel: 'M' }))
      .then(data => { if (active) setImage({ url, data }) })
      .catch(() => { if (active) setImage(undefined) })
    return () => { active = false }
  }, [url])
  const qr = url === fallback.url ? '/assets/download-qr.svg' : image?.url === url ? image.data : undefined
  return <figure className="apk-qr">
    {qr && <><img width="136" height="136" src={qr} alt="QR code for Sonqiva Music’s official APK download"/><figcaption>Scan with Android</figcaption></>}
  </figure>
}

export default function App() {
  const [release, setRelease] = useState(fallback)
  useEffect(() => {
    const controller = new AbortController()
    void latestRelease(controller.signal).then(result => { if (!controller.signal.aborted) setRelease(result) })
    return () => controller.abort()
  }, [])
  return <div id="top">
    <a href="#main" className="skip">Skip to content</a>
    <Header release={release}/>
    <main id="main" tabIndex={-1}>
      <section className="hero" aria-labelledby="hero-title">
        <div className="wrap hero-layout">
          <div className="hero-copy">
            <p className="kicker">Offline music player for Android</p>
            <h1 id="hero-title">Your music.<br/><span>Your way.</span></h1>
            <p className="lede">Play the music already on your phone. Browse your collection, make playlists, and keep listening offline.</p>
            <div className="hero-actions"><DownloadLink release={release}/><a className="quiet-link" href="#preview">Explore the player</a></div>
            <p className="release-details">{releaseDetails(release)}</p>
          </div>
          <figure className="hero-visual">
            <div className="art-sleeve"><span>THE LOCAL COLLECTION</span><strong>Afterimage</strong><small>NIGHT INDEX</small></div>
            <Phone hero screen="Now Playing"/>
            <figcaption>Illustrated Android interface · sample artwork</figcaption>
          </figure>
        </div>
        <div className="wrap hero-foot"><span>BUILT FOR YOUR LOCAL LIBRARY</span><a href="#features" aria-label="Scroll to features"><ArrowDown size={18} aria-hidden="true"/></a></div>
      </section>
      <section id="features" className="features" aria-labelledby="features-title">
        <div className="wrap features-layout">
          <div>
            <p className="kicker">The library</p><h2 id="features-title">Keep your<br/>collection close.</h2>
            <p className="lede">The albums you keep, the folders you made, the tracks you return to. Sonqiva gives them a place to play.</p>
          </div>
          <dl className="feature-notes">
            <div><dt>Find it your way.</dt><dd>Browse by songs, albums, artists or folders. Search your local library without going online.</dd></div>
            <div><dt>Make a mix.</dt><dd>Save favourites, build a playlist, or add one more track to the queue.</dd></div>
            <div><dt>Let it play.</dt><dd>Keep listening in the background, use lock-screen controls, or set a sleep timer for 15 to 60 minutes.</dd></div>
          </dl>
        </div>
      </section>
      <Suspense fallback={<section id="preview" className="wrap player-loading"><h2>Try the web player</h2><p role="status">Loading player controls…</p></section>}><Player/></Suspense>
      <Gallery/>
      <section className="offline" aria-labelledby="offline-title">
        <div className="wrap offline-layout">
          <h2 id="offline-title">Good music.<br/>No signal needed.</h2>
          <p>On a flight or halfway through a tunnel, the files on your phone still play. No streaming catalogue to load, and no account to sign in to.</p>
        </div>
      </section>
      <section id="install" className="installation" aria-labelledby="install-title">
        <div className="wrap install-layout"><div><p className="kicker">Installation</p><h2 id="install-title">From APK<br/>to play.</h2><p className="lede">The download comes directly from the official GitHub release.</p></div>
          <ol className="steps">
            <li><strong>Download the APK.</strong><span>Use any Download APK button on this site.</span></li>
            <li><strong>Open the downloaded file.</strong><span>Find it in your browser’s downloads or your file manager.</span></li>
            <li><strong>Follow Android’s prompts.</strong><span>If prompted, allow installation for the app opening the file. Keep Play Protect enabled.</span></li>
            <li><strong>Open Sonqiva.</strong><span>Grant music access so the player can find audio on your device.</span></li>
          </ol>
        </div>
      </section>
      <section id="privacy" className="privacy" aria-labelledby="privacy-title">
        <div className="wrap privacy-layout"><div><p className="kicker">Permissions</p><h2 id="privacy-title">What stays<br/>on your device.</h2></div>
          <div>
            <p>Sonqiva uses Android media access to find your audio. Playlists, favourites, playback history and preferences are stored on the device. Android manages backup according to your device settings.</p>
            <p>The inspected app manifest does not request Internet access, and the inspected dependencies do not include an analytics SDK. There is no account sign-in. Android may ask about notifications for playback controls.</p>
            <p>The web demo reads only files you select. It does not upload them; this website checks GitHub for release updates.</p>
            <a className="quiet-link" href={links.manifest}>Review the Android manifest</a>
          </div>
        </div>
      </section>
      <section id="faq" className="faq" aria-labelledby="faq-title">
        <div className="wrap faq-layout"><h2 id="faq-title">Good to know.</h2>
          <div>{faq.map(([q, a]) => <details key={q}><summary>{q}<span aria-hidden="true"/></summary><p>{a}{q.startsWith('Where') && <> <a href={links.issues}>Open GitHub Issues</a>.</>}</p></details>)}</div>
        </div>
      </section>
      <section id="download" className="final-download" aria-labelledby="download-title">
        <div className="wrap download-layout"><div>
          <img src={app.icon} width="72" height="72" alt=""/>
          <h2 id="download-title">Take your music<br/>with you.</h2>
          <div className="hero-actions"><DownloadLink release={release}/><a href={links.releases} className="quiet-link">Release notes</a></div>
          <p className="release-details">{releaseDetails(release)}</p>
        </div><Qr url={release.url}/></div>
      </section>
    </main>
    <footer className="wrap footer"><div><Brand/><p>Developed by {app.developer}</p></div>
      <nav aria-label="Footer navigation"><a href={links.repo}>GitHub</a><a href={links.releases}>Releases</a><a href={links.issues}>Report an issue</a><a href="#privacy">Privacy</a><a href="#top">Back to top <ArrowUp size={14} aria-hidden="true"/></a></nav>
    </footer>
  </div>
}
