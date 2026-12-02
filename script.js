
function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "0:00";

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

function setupMusicPlayer(options) {
    const music = document.getElementById(options.audioId);
    const playButton = document.getElementById(options.buttonId);
    const progressContainer = document.querySelector(options.progressContainer);
    const progressBar = document.getElementById(options.progressId);
    const currentTimeDisplay = document.getElementById(options.currentTimeId);
    const durationDisplay = document.getElementById(options.durationId);

    if (!music || !playButton || !progressContainer || !progressBar ||
        !currentTimeDisplay || !durationDisplay) {
        return null;
    }

    function updateProgress() {
        currentTimeDisplay.textContent = formatTime(music.currentTime);

        if (Number.isFinite(music.duration) && music.duration > 0) {
            const progress = (music.currentTime / music.duration) * 100;
            progressBar.style.width = `${progress}%`;
        }
    }

    playButton.addEventListener("click", async () => {
        try {
            if (music.paused) {
                await music.play();
            } else {
                music.pause();
            }
        } catch (error) {
            console.error("Audio playback error:", error);
        }
    });

    music.addEventListener("play", () => {
        playButton.textContent = "Ⅱ";
        playButton.setAttribute("aria-label", "Pause audio");
    });

    music.addEventListener("pause", () => {
        playButton.textContent = "▶";
        playButton.setAttribute("aria-label", "Play audio");
    });

    music.addEventListener("loadedmetadata", () => {
        durationDisplay.textContent = formatTime(music.duration);
        updateProgress();
    });

    music.addEventListener("timeupdate", updateProgress);

    progressContainer.addEventListener("click", (event) => {
        if (!Number.isFinite(music.duration) || music.duration <= 0) return;

        const rect = progressContainer.getBoundingClientRect();

        if (rect.width <= 0) return;

        const clickPosition = (event.clientX - rect.left) / rect.width;
        const percentage = Math.max(0, Math.min(1, clickPosition));

        music.currentTime = percentage * music.duration;
    });

    music.addEventListener("ended", () => {
        progressBar.style.width = "0%";
        currentTimeDisplay.textContent = "0:00";

        playButton.textContent = "▶";
        playButton.setAttribute("aria-label", "Play audio");

        if (options.onEnded) {
            options.onEnded(music);
        }
    });

    music.addEventListener("error", () => {
        console.error("Audio file failed to load:", music.currentSrc);
    });

    music.load();

    return music;
}


// BIRTHDAY HOMEPAGE PLAYER
const birthdayMusic = setupMusicPlayer({
    audioId: "funnybirthdaymusic",
    buttonId: "playButton",
    progressContainer: ".progress-container",
    progressId: "progressBar",
    currentTimeId: "currentTime",
    durationId: "duration"
});


// VOICE RECORDING THEN BIRTHDAY SONG
if (birthdayMusic) {
    const voiceSource = "music/voice.m4a";
    const birthdaySongSource = "music/my-birthday-song.mp3";
    let playingVoice = true;

    birthdayMusic.addEventListener("ended", async () => {
        try {
            const source = birthdayMusic.querySelector("source");

            if (playingVoice) {
                playingVoice = false;
                source.src = birthdaySongSource;
            } else {
                playingVoice = true;
                source.src = voiceSource;
            }

            birthdayMusic.load();

            if (!playingVoice) {
                await birthdayMusic.play();
            }

        } catch (error) {
            console.error("Automatic song switching error:", error);
        }
    });
}


// OUR MEMORIES PLAYER
setupMusicPlayer({
    audioId: "littleThingsAudio",
    buttonId: "littleThingsPlayButton",
    progressContainer: ".music-progress-container",
    progressId: "littleThingsProgress",
    currentTimeId: "littleThingsCurrentTime",
    durationId: "littleThingsDuration"
});
