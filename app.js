
import React, { useState, useRef, useEffect } from "react";

const songs = [
  { id: "bn-001", title: "বাংলা গান", language: "Bengali", url: "" },
  { id: "hi-001", title: "হিন্দি গান", language: "Hindi", url: "" },
  { id: "ta-001", title: "তামিল গান", language: "Tamil", url: "" }
];

const melodies = [
  { name: "Magic Melody 1", notes: [262,330,392,330,294,349,440,392] },
  { name: "Magic Melody 2", notes: [294,370,440,370,330,392,494,440] },
  { name: "Magic Melody 3", notes: [330,392,494,440,392,330,294,262] }
];

export default function App() {
  const [songIndex, setSongIndex] = useState(0);
  const [noteIndex, setNoteIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [status, setStatus] = useState("Demo music প্রস্তুত। Play চাপুন।");

  const audioRef = useRef(null);
  const gainRef = useRef(null);
  const contextRef = useRef(null);
  const timerRef = useRef(null);
  const playingRef = useRef(false);
  const noteRef = useRef(0);
  const songRef = useRef(0);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    songRef.current = songIndex;
  }, [songIndex]);

  function setupAudio() {
    if (!contextRef.current) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        setStatus("এই ব্রাউজারে Audio সাপোর্ট নেই।");
        return false;
      }

      const ctx = new AudioCtx();
      const gain = ctx.createGain();
      gain.gain.value = volume;
      gain.connect(ctx.destination);

      contextRef.current = ctx;
      gainRef.current = gain;
    }
    return true;
  }

  function playNote(frequency) {
    const ctx = contextRef.current;
    const master = gainRef.current;
    if (!ctx || !master) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.value = frequency;

    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

    osc.connect(gain);
    gain.connect(master);

    osc.start();
    osc.stop(ctx.currentTime + 0.4);
  }

  function musicStep() {
    const notes = melodies[songRef.current].notes;
    playNote(notes[noteRef.current % notes.length]);
    noteRef.current++;
    setNoteIndex(noteRef.current);
  }

  async function startMusic() {
    if (!setupAudio()) return;

    try {
      await contextRef.current.resume();

      if (playingRef.current) return;

      playingRef.current = true;
      setPlaying(true);
      setStatus("🎵 Demo music চলছে!");

      musicStep();
      timerRef.current = setInterval(musicStep, 400);
    } catch (error) {
      setStatus("গান চালানো যায়নি। আবার চেষ্টা করো।");
    }
  }

  function pauseMusic() {
    playingRef.current = false;
    setPlaying(false);
    clearInterval(timerRef.current);
    setStatus("Music paused");
  }

  function changeSong(direction) {
    pauseMusic();

    const next = (songRef.current + direction + melodies.length) % melodies.length;

    songRef.current = next;
    noteRef.current = 0;
    setSongIndex(next);
    setNoteIndex(0);
    setStatus("নতুন Demo Music প্রস্তুত!");
  }

  function selectSong(index) {
    pauseMusic();
    songRef.current = index;
    noteRef.current = 0;
    setSongIndex(index);
    setNoteIndex(0);
    setStatus("নতুন Demo Music প্রস্তুত!");
  }

  function changeVolume(value) {
    const v = Number(value);
    setVolume(v);
    if (gainRef.current) {
      gainRef.current.gain.value = v;
    }
    if (audioRef.current) {
      audioRef.current.volume = v;
    }
  }

  function playOnlineSong(index) {
    const song = songs[index];

    if (!song.url) {
      setStatus("এই গানের অনলাইন লিংক এখনো যোগ করা হয়নি।");
      return;
    }

    pauseMusic();

    const player = audioRef.current;
    player.src = song.url;
    player.volume = volume;

    player.play()
      .then(() => setStatus("🎵 " + song.title + " চলছে!"))
      .catch(() => setStatus("অনলাইন গান চালানো যায়নি।"));
  }

  useEffect(() => {
    return () => {
      clearInterval(timerRef.current);
      if (contextRef.current) contextRef.current.close();
      if (audioRef.current) audioRef.current.pause();
    };
  }, []);

  const card = {
    background: "#ffffff12",
    border: "1px solid #ffffff25",
    borderRadius: 20,
    padding: 20,
    marginBottom: 18
  };

  const button = {
    background: "#7c3aed",
    color: "white",
    border: 0,
    borderRadius: 30,
    padding: "12px 18px",
    margin: 5,
    fontSize: 16
  };

  return (
    <div style={{
      minHeight: "100vh",
      padding: 18,
      color: "white",
      fontFamily: "Arial",
      background: "linear-gradient(160deg,#100c27,#24104b,#090b20)"
    }}>

      <header style={{
        textAlign: "center",
        padding: 20,
        background: "linear-gradient(120deg,#6b21a8,#312e81)",
        borderRadius: 22
      }}>
        <h1>✨ MAGIC SONG ✨</h1>
        <p>তোমার পছন্দের সুর</p>
      </header>

      <section style={{...card, textAlign: "center", marginTop: 20}}>
        <h2>🎵 MAGIC MUSIC PLAYER</h2>

        <h3>{melodies[songIndex].name}</h3>

        <div style={{
          width: 150,
          height: 150,
          margin: "25px auto",
          borderRadius: "50%",
          background: "radial-gradient(circle,#f4cc70 0 12%,#49305f 13% 45%,#17132b 46% 65%,#a76bb7 66%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 45,
          boxShadow: "0 0 30px #a76bb7",
          animation: playing ? "spin 5s linear infinite" : "none"
        }}>
          🎵
        </div>

        <div style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 7,
          height: 45
        }}>
          {Array.from({length: 7}).map((_, i) => (
            <span key={i} style={{
              width: 7,
              height: playing ? 12 + ((noteIndex + i * 3) % 4) * 8 : 8,
              background: "#f4cc70",
              borderRadius: 8,
              transition: "height .15s"
            }} />
          ))}
        </div>

        <div style={{margin: 20}}>
          <button style={button} onClick={() => changeSong(-1)}>⏮</button>

          <button style={{
            ...button,
            borderRadius: 50,
            padding: 18,
            background: "#db2777"
          }} onClick={playing ? pauseMusic : startMusic}>
            {playing ? "⏸ Pause" : "▶ Play"}
          </button>

          <button style={button} onClick={() => changeSong(1)}>⏭</button>
        </div>

        <p>🔊 Volume</p>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={e => changeVolume(e.target.value)}
          style={{width: "100%", accentColor: "#d946ef"}}
        />

        <p style={{color: "#f0abfc"}}>{status}</p>
      </section>

      <section style={card}>
        <h2>🎼 Demo Music Collection</h2>

        {melodies.map((song, index) => (
          <div key={song.name} style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: 12,
            marginTop: 10,
            background: "#ffffff12",
            borderRadius: 12
          }}>
            <span>🎵 {song.name}</span>
            <button style={button} onClick={() => selectSong(index)}>
              Select
            </button>
          </div>
        ))}
      </section>

      <section style={card}>
        <h2>🌍 Online Song Collection</h2>

        {songs.map((song, index) => (
          <div key={song.id} style={{
            padding: 12,
            marginTop: 10,
            background: "#ffffff12",
            borderRadius: 12
          }}>
            <p>{song.title} — {song.language}</p>
            <button style={button} onClick={() => playOnlineSong(index)}>
              ▶ Play
            </button>
          </div>
        ))}
      </section>

      <section style={card}>
        <h2>🎤 Voice Song</h2>
        <p>নিজের কণ্ঠে গান রেকর্ড করার সুবিধা পরবর্তী ধাপে যুক্ত হবে।</p>
      </section>

      <audio
        ref={audioRef}
        onEnded={() => setStatus("গান শেষ হয়েছে।")}
        onError={() => setStatus("গান লোড করা যায়নি।")}
      />

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>

      <footer style={{textAlign: "center", color: "#aaa"}}>
        MAGIC SONG © 2026
      </footer>
    </div>
  );
}

