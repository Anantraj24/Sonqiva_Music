import { AudioLines, ChevronDown, FolderOpen, Heart, House, ListMusic, Music2, Play, Repeat2, Search, Settings2, Shuffle, SkipBack, SkipForward } from 'lucide-react'

export const screens = [
  { title: 'Home', description: 'Return to recent tracks or shuffle your library.' },
  { title: 'Now Playing', description: 'Playback, shuffle, repeat, queue and sleep timer.' },
  { title: 'Library', description: 'Browse songs, artists, folders and favourites.' },
  { title: 'Albums', description: 'Open an album and play it from the beginning.' },
  { title: 'Playlists', description: 'Build your own mixes from local tracks.' },
  { title: 'Search', description: 'Find songs, artists and albums on your device.' },
  { title: 'Settings', description: 'Manage visible folders, rescan or resume playback.' },
] as const
export type Screen = typeof screens[number]['title']
const records = [
  { name: 'Afterimage', artist: 'Night Index', cover: 'afterimage' },
  { name: 'Slow Light', artist: 'The Quiet Hours', cover: 'slow-light' },
  { name: 'Daybreak', artist: 'North Window', cover: 'daybreak' },
]

export function Phone({ screen, hero = false }: { screen: Screen; hero?: boolean }) {
  const playing = screen === 'Now Playing'
  return <div className={`phone ${hero ? 'phone-hero' : ''}`} aria-hidden="true">
    <div className="phone-status"><span>9:41</span><span className="punch"/><span>▮▮▮ ▰</span></div>
    {playing ? <>
      <div className="phone-top"><ChevronDown/> <span>NOW PLAYING</span><ListMusic/></div>
      <img className="cover" src="/assets/afterimage.webp" alt="" width="480" height="480" loading={hero ? 'eager' : 'lazy'} fetchPriority={hero ? 'high' : undefined}/>
      <div className="song-title"><div><strong>Afterimage</strong><small>Night Index</small></div><Heart/></div>
      <div className="phone-seek"/><div className="phone-time"><span>1:24</span><span>3:48</span></div>
      <div className="phone-controls"><Shuffle/><SkipBack/><b><Play fill="currentColor"/></b><SkipForward/><Repeat2/></div>
      <div className="phone-tools"><span>1.0×</span><span>Timer</span><span>Queue (3)</span></div>
    </> : <>
      <div className="phone-heading">{screen === 'Home' ? <><small>Good day</small><strong>Sonqiva</strong></> : <strong>{screen === 'Library' ? 'Your Library' : screen}</strong>}</div>
      {['Library','Albums','Playlists'].includes(screen) && <div className="phone-tags"><span>Songs</span><span>Albums</span><span>Artists</span><span>Playlists</span></div>}
      {screen === 'Home' && <div className="phone-tags"><span><Shuffle/> Shuffle All</span><span><Heart/> Favorites</span></div>}
      {screen === 'Search' && <div className="phone-tags"><span><Search/> afterimage</span><span>Songs</span></div>}
      {screen === 'Settings' ? <div className="phone-list">{['System Equalizer','Low-Memory Mode','Auto Resume Session','Rescan Media Storage','Folder Visibility'].map((s,i)=><div key={s}><b><Settings2/></b><span>{s}</span><small>{i===2 ? 'On' : '›'}</small></div>)}</div> :
        screen === 'Playlists' ? <div className="phone-list">{['Create New Playlist','Late-night listening','On the train'].map(s=><div key={s}><b><ListMusic/></b><span>{s}</span></div>)}</div> :
          screen === 'Albums' || screen === 'Home' ? <><h3>{screen==='Home' ? 'Albums' : 'Recently added'}</h3><div className="phone-albums">{records.slice(0,2).map(r=><div key={r.name}><img src={`/assets/${r.cover}.webp`} width="480" height="480" loading="lazy" alt=""/><strong>{r.name}</strong><small>{r.artist}</small></div>)}</div>{screen==='Home' && <h3>Recently Added Songs</h3>}</> :
            <div className="phone-list">{records.slice(0, screen === 'Search' ? 1 : 3).map(r=><div key={r.name}><img src={`/assets/${r.cover}.webp`} width="480" height="480" loading="lazy" alt=""/><span>{r.name}<small>{r.artist}</small></span><small>⋮</small></div>)}</div>}
      <div className="phone-mini"><AudioLines/> <span>Afterimage<small>Night Index</small></span><Play fill="currentColor"/></div>
      <div className="phone-tabs"><House/><Music2/><FolderOpen/><Search/></div>
    </>}
    <div className="phone-gesture"/>
  </div>
}
