
const songs = [
  { id: "bn-001", title: "বাংলা গান", language: "Bengali", url: "" },
  { id: "hi-001", title: "হিন্দি গান", language: "Hindi", url: "" },
  { id: "ta-001", title: "তামিল গান", language: "Tamil", url: "" }
];

const player = new Audio();
player.preload = "none";

function playSong(index) {
  const song = songs[index];
  if (!song || !song.url) {
    alert("এই গানের অনলাইন লিংক এখনো যোগ করা হয়নি।");
    return;
  }
  player.src = song.url;
  player.play().catch(() => alert("গান চালানো যায়নি।"));
}

function pauseSong() {
  player.pause();
}

function resumeSong() {
  player.play().catch(console.error);
}

function stopSong() {
  player.pause();
  player.currentTime = 0;
}

function setVolume(value) {
  player.volume = Math.max(0, Math.min(1, Number(value)));
}

window.MagicSong = {
  songs,
  player,
  playSong,
  pauseSong,
  resumeSong,
  stopSong,
  setVolume
};


const musicPlayer = document.getElementById("musicPlayer");
const playMusic = document.getElementById("playMusic");
const musicStatus = document.getElementById("musicStatus");
const trackName = document.getElementById("trackName");
const musicVolume = document.getElementById("musicVolume");

let audioContext;
let masterGain;
let musicTimer;
let playing = false;
let songIndex = 0;
let noteIndex = 0;

const melodies = [
  {
    name: "Magic Melody 1",
    notes: [262,330,392,330,294,349,440,392]
  },
  {
    name: "Magic Melody 2",
    notes: [294,370,440,370,330,392,494,440]
  },
  {
    name: "Magic Melody 3",
    notes: [330,392,494,440,392,330,294,262]
  }
];

function playNote(frequency) {
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();

  osc.type = "sine";
  osc.frequency.value = frequency;

  gain.gain.setValueAtTime(0.001,audioContext.currentTime);
  gain.gain.linearRampToValueAtTime(
    0.16,audioContext.currentTime + 0.04
  );
  gain.gain.exponentialRampToValueAtTime(
    0.001,audioContext.currentTime + 0.35
  );

  osc.connect(gain);
  gain.connect(masterGain);

  osc.start();
  osc.stop(audioContext.currentTime + 0.4);
}

function musicStep() {
  const notes = melodies[songIndex].notes;
  playNote(notes[noteIndex % notes.length]);
  noteIndex++;
}

function startMusic() {
  if (!audioContext) {
    audioContext = new (
      window.AudioContext || window.webkitAudioContext
    )();

    masterGain = audioContext.createGain();
    masterGain.connect(audioContext.destination);
  }

  audioContext.resume();

  if (playing) return;

  playing = true;
  musicPlayer.classList.add("playing");
  playMusic.textContent = "⏸ Pause";
  musicStatus.textContent = "🎵 Demo music চলছে!";

  musicStep();
  musicTimer = setInterval(musicStep, 400);
}

function pauseMusic() {
  playing = false;
  clearInterval(musicTimer);
  musicPlayer.classList.remove("playing");
  playMusic.textContent = "▶ Play";
  musicStatus.textContent = "Music paused";
}

playMusic.addEventListener("click", () => {
  if (playing) {
    pauseMusic();
  } else {
    startMusic();
  }
});

function changeSong(direction) {
  pauseMusic();

  songIndex = (
    songIndex + direction + melodies.length
  ) % melodies.length;

  noteIndex = 0;
  trackName.textContent = melodies[songIndex].name;
  musicStatus.textContent = "নতুন Demo Music প্রস্তুত!";

  startMusic();
}

document.getElementById("nextMusic")
  .addEventListener("click", () => changeSong(1));

document.getElementById("prevMusic")
  .addEventListener("click", () => changeSong(-1));

musicVolume.addEventListener("input", event => {
  if (masterGain) {
    masterGain.gain.value = Number(event.target.value);
  }
});
