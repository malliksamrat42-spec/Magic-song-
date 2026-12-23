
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

