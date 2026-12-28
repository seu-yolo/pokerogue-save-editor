import { initLanguage, locale } from "./language.js";

const player = document.querySelector("video");
const play = document.querySelector("#play");
const error = document.querySelector("#play-error");
const chapters = document.querySelector(".chapters");
const buttons = [...chapters.querySelectorAll("[data-time]")];

const track = player.textTracks[0];
function caption() {
  // A seek to a shared boundary can leave both adjacent cues active in Chrome.
  const cue = Array.from(track.activeCues || []).at(-1);
  document.querySelector("#caption").textContent = cue?.text.split("\n")[locale === "en" ? 1 : 0] || "";
}
track.mode = "hidden";
track.addEventListener("cuechange", caption);
initLanguage(caption);

function showError() {
  error.hidden = false;
  play.hidden = true;
  chapters.hidden = true;
}

async function start(time) {
  try {
    player.controls = true;
    if (time !== undefined) player.currentTime = time;
    await player.play();
  } catch (err) {
    if (err.name !== "AbortError") showError();
  }
}

function markChapter() {
  const current = buttons.findLast(button => Number(button.dataset.time) <= player.currentTime);
  for (const button of buttons) {
    if (button === current) button.setAttribute("aria-current", "time");
    else button.removeAttribute("aria-current");
  }
}

player.addEventListener("click", () => {
  if (!player.controls) start();
});
play.addEventListener("click", () => {
  start();
  player.focus({ preventScroll: true });
});
for (const button of buttons) {
  button.addEventListener("click", () => start(Number(button.dataset.time)));
}
player.addEventListener("play", () => {
  play.hidden = true;
  error.hidden = true;
  chapters.hidden = false;
});
player.addEventListener("timeupdate", markChapter);
player.addEventListener("error", showError);
if (player.error) showError();
else {
  player.controls = false;
  play.hidden = false;
  chapters.hidden = false;
  markChapter();
}
