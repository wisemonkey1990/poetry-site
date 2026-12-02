const STORAGE_KEY = "shijing_background_music";
const AUDIO_PATH = "audio/shijing-background-loop.mp3";

let audio;
let enabled = safeReadStorage(STORAGE_KEY) === "playing";

function safeReadStorage(key) {
  try { return localStorage.getItem(key); }
  catch { return null; }
}

function safeWriteStorage(key, value) {
  try { localStorage.setItem(key, value); }
  catch { /* 隐私模式或存储已满 */ }
}

export function initializeBackgroundMusic() {
  if (audio) return;
  audio = new Audio(`${import.meta.env.BASE_URL}${AUDIO_PATH}`);
  audio.loop = true;
  audio.preload = "none";
  audio.volume = 0.24;
  audio.setAttribute("aria-hidden", "true");

  // 按钮由页眉（app-shell）渲染；用事件委托，页眉重绘后依然有效
  document.addEventListener("click", (event) => {
    if (/** @type {Element} */ (event.target).closest?.(".music-toggle")) toggleMusic();
  });
  document.body.append(audio);

  audio.addEventListener("play", () => updateMusicButton());
  audio.addEventListener("pause", () => updateMusicButton());
  audio.addEventListener("error", () => updateMusicButton("error"));
  updateMusicButton(enabled ? "pending" : "paused");

  if (enabled) {
    tryPlay();
    document.addEventListener("pointerdown", startAfterInteraction, { once: true, capture: true });
    document.addEventListener("keydown", startAfterInteraction, { once: true, capture: true });
  }
}

async function toggleMusic() {
  if (!audio) return;
  if (!audio.paused) {
    enabled = false;
    audio.pause();
    safeWriteStorage(STORAGE_KEY, "paused");
    return;
  }
  enabled = true;
  safeWriteStorage(STORAGE_KEY, "playing");
  await tryPlay();
}

async function tryPlay() {
  if (!enabled || !audio) return;
  try {
    await audio.play();
  } catch {
    updateMusicButton("pending");
  }
}

function startAfterInteraction(event) {
  if (event?.target?.closest?.(".music-toggle")) return;
  tryPlay();
}

function updateMusicButton(forcedState) {
  const button = document.getElementById("musicToggle");
  if (!button || !audio) return;
  const state = forcedState || (audio.paused ? (enabled ? "pending" : "paused") : "playing");
  button.dataset.state = state;
  button.classList.toggle("is-playing", state === "playing");
  const copy = state === "playing" ? "暂停背景音乐" : state === "error" ? "背景音乐暂不可用" : "播放背景音乐";
  button.setAttribute("aria-label", copy);
  button.setAttribute("title", copy);
  button.setAttribute("aria-pressed", String(state === "playing"));
}