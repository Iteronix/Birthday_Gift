// Small interactions for the birthday surprise.
const opening = document.getElementById("opening");
const openSurpriseButton = document.getElementById("open-surprise");
const partyHorn = document.getElementById("party-horn");
const musicStatus = document.getElementById("music-status");
const musicDisc = document.getElementById("music-disc");
const readLetterButton = document.getElementById("read-letter");
const letterPreview = document.getElementById("letter-preview");
const letterCopy = document.getElementById("letter-copy");
const candles = Array.from(document.querySelectorAll(".candle"));
const wishMessage = document.getElementById("wish-message");
const blowCandlesButton = document.getElementById("blow-candles");
const relightButton = document.getElementById("relight-candles");
const cakeDisplay = document.getElementById("cake-display");
const cakeSurprise = document.getElementById("cake-surprise");
const lastArrivingTulip = document.querySelector(".arriving-tulip:last-child");
let isBlowingCandles = false;
let birthdayMusicPlayer = null;
let isBirthdayMusicPlaying = false;
let resumeMusicAfterHorn = false;
let userRequestedSound = false;
let mutedAutoplayAttempted = false;

window.onYouTubeIframeAPIReady = () => {
  birthdayMusicPlayer = new YT.Player("birthday-music", {
    events: {
      onReady(event) {
        birthdayMusicPlayer = event.target;
        if (userRequestedSound) {
          birthdayMusicPlayer.unMute();
          birthdayMusicPlayer.setVolume(100);
        }
        birthdayMusicPlayer.playVideo();
      },
      onStateChange(event) {
        isBirthdayMusicPlaying = event.data === YT.PlayerState.PLAYING;
        musicDisc.classList.toggle("is-playing", isBirthdayMusicPlaying);
        musicStatus.textContent = isBirthdayMusicPlaying
          ? birthdayMusicPlayer.isMuted()
            ? "The song is playing quietly. Open your surprise to turn on sound."
            : "Now playing."
          : "Trying to start the song automatically...";
      },
      onAutoplayBlocked() {
        if (userRequestedSound) {
          musicStatus.textContent = "Your browser blocked autoplay. Press Play in the player to hear the song.";
          return;
        }
        if (mutedAutoplayAttempted) return;

        mutedAutoplayAttempted = true;
        birthdayMusicPlayer.mute();
        birthdayMusicPlayer.playVideo();
        musicStatus.textContent = "Starting the song quietly. Open your surprise to turn on sound.";
      },
      onError() {
        musicStatus.textContent = "The song player could not be loaded. Check your connection and try again.";
      }
    }
  });
};

const youtubeApiScript = document.createElement("script");
youtubeApiScript.src = "https://www.youtube.com/iframe_api";
document.head.append(youtubeApiScript);

function playPartyHorn() {
  resumeMusicAfterHorn = isBirthdayMusicPlaying;
  if (resumeMusicAfterHorn) birthdayMusicPlayer.pauseVideo();
  partyHorn.currentTime = 0;

  partyHorn.play().catch((error) => {
    const shouldResumeMusic = resumeMusicAfterHorn;
    resumeMusicAfterHorn = false;
    musicStatus.textContent = error.name === "NotAllowedError"
      ? "Party horn playback was blocked."
      : "The party horn could not be played.";
    if (shouldResumeMusic) birthdayMusicPlayer.playVideo();
  });
}

partyHorn.addEventListener("ended", () => {
  const shouldResumeMusic = resumeMusicAfterHorn;
  resumeMusicAfterHorn = false;
  musicStatus.textContent = "The party horn has finished.";
  if (shouldResumeMusic) birthdayMusicPlayer.playVideo();
});

partyHorn.addEventListener("error", () => {
  musicStatus.textContent = "The party horn file could not be loaded.";
});

lastArrivingTulip.addEventListener("animationend", () => {
  opening.classList.add("is-assembled");
  openSurpriseButton.disabled = false;
}, { once: true });

openSurpriseButton.addEventListener("click", () => {
  userRequestedSound = true;
  if (birthdayMusicPlayer) {
    birthdayMusicPlayer.unMute();
    birthdayMusicPlayer.setVolume(100);
    birthdayMusicPlayer.playVideo();
    musicStatus.textContent = "Now playing.";
  }
  opening.classList.add("is-blooming");
  opening.classList.add("is-leaving");
  window.setTimeout(() => {
    opening.hidden = true;
    document.getElementById("welcome").scrollIntoView({ behavior: "smooth" });
  }, 900);
});

readLetterButton.addEventListener("click", () => {
  const isOpen = readLetterButton.getAttribute("aria-expanded") === "true";
  readLetterButton.setAttribute("aria-expanded", String(!isOpen));
  letterCopy.hidden = isOpen;
  letterPreview.hidden = !isOpen;
  readLetterButton.innerHTML = isOpen
    ? 'Read My Little Letter <span aria-hidden="true">💗</span>'
    : 'Fold My Little Letter <span aria-hidden="true">💌</span>';
});

async function blowOutCandles() {
  if (isBlowingCandles || cakeDisplay.classList.contains("is-bursting")) return;

  isBlowingCandles = true;
  blowCandlesButton.disabled = true;
  candles.forEach((candle) => {
    candle.disabled = true;
  });

  for (let index = 0; index < candles.length; index += 1) {
    const candle = candles[index];
    candle.classList.add("is-out");
    candle.setAttribute("aria-label", `Candle ${index + 1} is out`);
    await new Promise((resolve) => window.setTimeout(resolve, 420));
  }

  cakeSurprise.addEventListener("animationstart", playPartyHorn, { once: true });
  cakeDisplay.classList.add("is-bursting");
  cakeSurprise.setAttribute("aria-hidden", "false");
  wishMessage.hidden = false;
  blowCandlesButton.hidden = true;
  relightButton.hidden = false;
  isBlowingCandles = false;
}

blowCandlesButton.addEventListener("click", blowOutCandles);
candles.forEach((candle) => candle.addEventListener("click", blowOutCandles));

relightButton.addEventListener("click", () => {
  candles.forEach((candle, index) => {
    candle.classList.remove("is-out");
    candle.disabled = false;
    candle.setAttribute("aria-label", `Blow out candle ${index + 1}`);
  });
  cakeDisplay.classList.remove("is-bursting");
  cakeSurprise.setAttribute("aria-hidden", "true");
  wishMessage.hidden = true;
  relightButton.hidden = true;
  blowCandlesButton.hidden = false;
  blowCandlesButton.disabled = false;
});

if ("IntersectionObserver" in window) {
  const cakeEntranceObserver = new IntersectionObserver((entries, observer) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      cakeDisplay.classList.add("is-visible");
      observer.disconnect();
    }
  }, { threshold: 0.2 });
  cakeEntranceObserver.observe(cakeDisplay);
} else {
  cakeDisplay.classList.add("is-visible");
}
