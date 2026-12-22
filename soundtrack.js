
 // ==========================================
 // BACKROOMS: NO WAY OUT
 // DYNAMIC SOUNDTRACK SYSTEM
 // ==========================================

export function createSoundtrack() {

    console.log("SOUNDTRACK SYSTEM LOADING");

    // All audio files must be beside index.html.

    const ambientTracks = [
        new Audio("./01_lobby_ambient.wav"),
        new Audio("./02_habitable_zone_ambient.wav"),
        new Audio("./03_pipe_dreams_ambient.wav"),
        new Audio("./04_electrical_station_ambient.wav")
    ];

    const chaseTrack = new Audio("./01_lobby_ambient.wav");

    // ======================================
    // AUDIO SETTINGS
    // ======================================

    for (const track of ambientTracks) {
        track.loop = true;
        track.volume = 0.45;
        track.preload = "auto";
    }

    chaseTrack.loop = true;
    chaseTrack.volume = 0.70;
    chaseTrack.preload = "auto";

    const DETECTION_RANGE = 45;

    let currentLevel = 0;
    let currentTrack = null;

    let chasing = false;
    let unlocked = false;
    let paused = true;

    // ======================================
    // STOP CURRENT TRACK
    // ======================================

    function stopCurrentTrack() {

        if (!currentTrack) return;

        currentTrack.pause();
        currentTrack.currentTime = 0;

        currentTrack = null;
    }

    // ======================================
    // PLAY TRACK
    // ======================================

    function playTrack(track) {

        if (currentTrack === track) return;

        stopCurrentTrack();

        currentTrack = track;
        currentTrack.currentTime = 0;

        if (!unlocked || paused) return;

        track.play().catch(error => {
            console.warn("AUDIO PLAYBACK FAILED:", error);
        });

        console.log("NOW PLAYING:", track.src);
    }

    // ======================================
    // SELECT CORRECT TRACK
    // ======================================

    function refreshTrack() {

        if (chasing) {
            playTrack(chaseTrack);
            return;
        }

        const ambient = ambientTracks[currentLevel];

        if (ambient) {
            playTrack(ambient);
        }
    }

    // ======================================
    // UNLOCK AUDIO
    // Call from the START button.
    // ======================================

    function start() {

        unlocked = true;
        paused = false;

        refreshTrack();

        console.log("SOUNDTRACK STARTED");
    }

    // ======================================
    // CHANGE LEVEL
    // ======================================

    function setLevel(levelIndex) {

        if (
            levelIndex < 0 ||
            levelIndex >= ambientTracks.length
        ) {
            console.warn("INVALID SOUNDTRACK LEVEL:", levelIndex);
            return;
        }

        currentLevel = levelIndex;

        console.log("SOUNDTRACK LEVEL:", currentLevel);

        refreshTrack();
    }

    // ======================================
    // CHASE STATE
    // ======================================

    function setChasing(value) {

        value = Boolean(value);

        if (chasing === value) return;

        chasing = value;

        if (chasing) {
            console.log("CHASE MUSIC ACTIVATED");
        } else {
            console.log("CHASE MUSIC ENDED");
        }

        refreshTrack();
    }

    // ======================================
    // AUTOMATIC ENEMY DETECTION
    // ======================================

    function update(player, enemies) {

        if (!player || !player.position) return;

        let enemyDetected = false;

        for (const enemy of enemies) {

            if (!enemy.alive || !enemy.model) continue;

            const dx =
                player.position.x -
                enemy.model.position.x;

            const dz =
                player.position.z -
                enemy.model.position.z;

            const distance = Math.hypot(dx, dz);

            if (distance <= DETECTION_RANGE) {

                enemyDetected = true;
                break;

            }
        }

        setChasing(enemyDetected);
    }

    // ======================================
    // PAUSE / RESUME
    // ======================================

    function setPaused(value) {

        paused = Boolean(value);

        if (paused) {

            if (currentTrack) {
                currentTrack.pause();
            }

            console.log("SOUNDTRACK PAUSED");

        } else {

            if (unlocked) {
                refreshTrack();
            }

            console.log("SOUNDTRACK RESUMED");

        }
    }

    // ======================================
    // CLEANUP
    // ======================================

    function dispose() {

        stopCurrentTrack();

        for (const track of ambientTracks) {
            track.pause();
            track.src = "";
        }

        chaseTrack.pause();
        chaseTrack.src = "";

        console.log("SOUNDTRACK DISPOSED");
    }

    console.log("SOUNDTRACK SYSTEM ONLINE");

    return {
        start,
        setLevel,
        setChasing,
        update,
        setPaused,
        dispose
    };
}
