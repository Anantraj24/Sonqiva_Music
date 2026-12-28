import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { AudioLines, CircleAlert, FileAudio, FolderOpen, Headphones, Heart, Pause, Play, Repeat1, Shuffle, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import './player.css';

type Track = { name: string; url: string; bytes: number };
const audioExtension = /\.(aac|aiff?|alac|flac|m4a|m4b|mp3|oga|ogg|opus|wav|webm|wma)$/i;
const waveform = [9, 14, 24, 13, 36, 24, 46, 31, 20, 40, 51, 29, 17, 39, 61, 46, 20, 39, 50, 31, 26, 13, 29, 47, 63, 35, 48, 23, 35, 51, 15, 22, 33, 16, 10, 19, 11, 5];

function clock(seconds: number) {
  const total = Math.floor(Number.isFinite(seconds) ? Math.max(0, seconds) : 0);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

function fileSize(bytes: number) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default function Player() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const pickerRef = useRef<HTMLInputElement>(null);
  const queuedRef = useRef<Track[]>([]);
  const playRequest = useRef(0);
  const shuffleOrder = useRef<number[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [active, setActive] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState('');
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const track = tracks[active];

  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      playRequest.current += 1;
      audio?.pause();
      audio?.removeAttribute('src');
      if (audio) audio.load();
      queuedRef.current.forEach(({ url }) => URL.revokeObjectURL(url));
      queuedRef.current = [];
    };
  }, []);

  function play(audio: HTMLAudioElement) {
    const request = ++playRequest.current;
    setError('');
    void audio.play().catch((reason: unknown) => {
      if (request !== playRequest.current) return;
      setPlaying(false);
      setError(reason instanceof DOMException && reason.name === 'NotAllowedError'
        ? 'Playback was blocked. Press Play to try again.'
        : 'This browser couldn’t play this file. Try another audio file.');
    });
  }

  function choose(index: number, autoplay: boolean, queue = tracks) {
    const audio = audioRef.current;
    if (!audio || !queue[index]) return;
    playRequest.current += 1;
    audio.pause();
    audio.src = queue[index].url;
    audio.load();
    setActive(index);
    setPlaying(false);
    setError('');
    setElapsed(0);
    setDuration(0);
    if (autoplay) play(audio);
  }

  function pick(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;
    const selected = files.filter((file) => file.size > 0 && (file.type.startsWith('audio/') || audioExtension.test(file.name)));
    if (!selected.length) {
      setError('No playable audio files were selected. Try choosing a different file.');
      return;
    }
    const next = selected.map((file) => ({ name: file.name, url: URL.createObjectURL(file), bytes: file.size }));
    const previous = queuedRef.current;
    queuedRef.current = next;
    setTracks(next);
    setFavorites([]);
    shuffleOrder.current = [];
    choose(0, false, next);
    previous.forEach(({ url }) => URL.revokeObjectURL(url));
    if (selected.length < files.length) setError('Files that didn’t look like audio were skipped.');
  }

  function toggle() {
    const audio = audioRef.current;
    if (!audio || !track) return;
    if (audio.paused) {
      if (audio.ended) audio.currentTime = 0;
      play(audio);
    } else {
      playRequest.current += 1;
      audio.pause();
    }
  }

  function next(autoplay: boolean) {
    if (shuffle) {
      if (tracks.length < 2) return false;
      const candidates = tracks.map((_, index) => index)
        .filter((index) => index !== active && !shuffleOrder.current.includes(index));
      if (!candidates.length) return false;
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      if (chosen === undefined) return false;
      shuffleOrder.current.push(active);
      choose(chosen, autoplay);
      return true;
    }
    if (active + 1 >= tracks.length) return false;
    choose(active + 1, autoplay);
    return true;
  }

  function previous() {
    const audio = audioRef.current;
    if (!audio || !track) return;
    const previousIndex = shuffle ? shuffleOrder.current.at(-1) ?? -1 : active - 1;
    if (audio.currentTime > 3 || previousIndex < 0) {
      if (Number.isFinite(audio.duration)) {
        audio.currentTime = 0;
        setElapsed(0);
      }
    } else {
      if (shuffle) shuffleOrder.current.pop();
      choose(previousIndex, !audio.paused);
    }
  }

  const favorite = !!track && favorites.includes(track.url);
  const canSkip = !!track && (shuffle ? tracks.some((_, index) => index !== active && !shuffleOrder.current.includes(index)) : active + 1 < tracks.length);

  return (
    <section id="preview" className="sq-preview" aria-labelledby="sq-preview-title">
      <div className="sq-preview-copy">
        <p className="sq-preview-kicker"><Headphones size={16} aria-hidden="true" /> Try it here</p>
        <h2 id="sq-preview-title">Bring a track.</h2>
        <p>Pick an audio file from your device and try the essentials, right here in the browser.</p>
        <p className="sq-preview-disclaimer">This web demo is separate from the Android app. It plays the file locally without uploading it, and browser format support may vary.</p>
        <button type="button" className="sq-player-pick" onClick={() => pickerRef.current?.click()}><FolderOpen size={18} aria-hidden="true" /> {tracks.length ? 'Choose different files' : 'Choose audio files'}</button>
        <input ref={pickerRef} type="file" accept="audio/*,.flac,.opus,.m4a,.ogg,.webm" multiple onChange={pick} hidden aria-label="Choose local audio files" />
      </div>
      <div className="sq-player">
        <audio
          ref={audioRef}
          preload="metadata"
          onLoadStart={() => setLoading(true)}
          onCanPlay={() => setLoading(false)}
          onLoadedMetadata={(event) => { setLoading(false); setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0); }}
          onDurationChange={(event) => setDuration(Number.isFinite(event.currentTarget.duration) ? event.currentTarget.duration : 0)}
          onTimeUpdate={(event) => setElapsed(event.currentTarget.currentTime)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={(event) => {
            if (repeat) {
              event.currentTarget.currentTime = 0;
              play(event.currentTarget);
            } else if (!next(true)) setPlaying(false);
          }}
          onError={(event) => {
            if (!event.currentTarget.getAttribute('src')) return;
            setLoading(false);
            setPlaying(false);
            setError('This browser couldn’t play this file. Try another audio file.');
          }}
        />
        <div className="sq-player-top"><span><AudioLines size={16} aria-hidden="true" /> Browser player</span><span className="sq-player-status" data-playing={playing}>{playing ? 'Playing' : track && loading ? 'Loading' : track ? 'Paused' : 'Idle'}</span></div>
        <div className="sq-player-track"><div className="sq-player-art"><FileAudio size={23} aria-hidden="true" /></div><div className="sq-player-track-info"><p title={track?.name}>{track?.name || 'Nothing queued'}</p><span>{track ? `Track ${active + 1} of ${tracks.length} · ${fileSize(track.bytes)}` : 'Your local files will appear here'}</span></div>
          <button type="button" className="sq-player-icon sq-player-state" disabled={!track} aria-pressed={favorite} aria-label="Favorite this track" onClick={() => {
            if (track) setFavorites((existing) => favorite ? existing.filter((url) => url !== track.url) : [...existing, track.url]);
          }}><Heart size={18} fill={favorite ? 'currentColor' : 'none'} aria-hidden="true" /></button>
        </div>
        <div className="sq-player-waveform" aria-hidden="true">{waveform.map((height, index) => <i key={index} data-played={!!duration && index / waveform.length < elapsed / duration} style={{ height }} />)}</div>
        <label className="sq-player-seek"><span className="sq-player-sr">Seek audio</span><input type="range" min={0} max={duration || 1} step="0.05" value={Math.min(elapsed, duration)} disabled={!track || !duration} aria-valuetext={clock(elapsed)} onChange={(event) => {
          const audio = audioRef.current;
          if (audio && duration) {
            audio.currentTime = Number(event.target.value);
            setElapsed(audio.currentTime);
          }
        }} /></label>
        <div className="sq-player-times" aria-hidden="true"><span>{clock(elapsed)}</span><span>−{clock(duration - elapsed)}</span></div>
        <div className="sq-player-actions">
          <div className="sq-player-transport">
            <button type="button" className="sq-player-icon sq-player-state" aria-label="Shuffle tracks" aria-pressed={shuffle} disabled={tracks.length < 2} onClick={() => { shuffleOrder.current = []; setShuffle(!shuffle); }}><Shuffle size={17} aria-hidden="true" /></button>
            <button type="button" className="sq-player-icon" disabled={!track} onClick={previous} aria-label={(shuffle ? shuffleOrder.current.length > 0 : active > 0) && elapsed <= 3 ? 'Previous track' : 'Restart track'}><SkipBack size={19} aria-hidden="true" /></button>
            <button type="button" className="sq-player-icon sq-player-play" disabled={!track} onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <Pause size={22} fill="currentColor" aria-hidden="true" /> : <Play size={22} fill="currentColor" aria-hidden="true" />}</button>
            <button type="button" className="sq-player-icon" disabled={!canSkip} onClick={() => next(playing)} aria-label="Next track"><SkipForward size={19} aria-hidden="true" /></button>
            <button type="button" className="sq-player-icon sq-player-state" aria-label="Repeat track" aria-pressed={repeat} disabled={!track} onClick={() => setRepeat(!repeat)}><Repeat1 size={18} aria-hidden="true" /></button>
          </div>
          <div className="sq-player-volume">
            <button type="button" className="sq-player-icon" aria-label={muted ? 'Unmute' : 'Mute'} aria-pressed={muted} onClick={() => {
              const audio = audioRef.current;
              if (audio) { audio.muted = !muted; setMuted(audio.muted); }
            }}>{muted || !volume ? <VolumeX size={19} aria-hidden="true" /> : <Volume2 size={19} aria-hidden="true" />}</button>
            <label><span className="sq-player-sr">Playback volume</span><input type="range" min={0} max={1} step="0.05" value={volume} aria-valuetext={`${Math.round(volume * 100)} percent`} onChange={(event) => {
              const audio = audioRef.current;
              if (audio) { audio.volume = Number(event.target.value); setVolume(audio.volume); }
            }} /></label>
          </div>
        </div>
        {error && <p className="sq-player-error" role="status"><CircleAlert size={16} aria-hidden="true" /> {error}</p>}
        {tracks.length > 1 && <ol className="sq-queue" aria-label="Audio queue">{tracks.map((item, index) => (
          <li key={item.url}><button type="button" aria-current={active === index ? 'true' : undefined} title={item.name} onClick={() => { if (index !== active) { shuffleOrder.current = []; choose(index, playing); } }}><span>{index + 1}</span><span>{item.name}</span><span>{active === index ? 'Selected' : fileSize(item.bytes)}</span></button></li>
        ))}</ol>}
      </div>
    </section>
  );
}
