
 // ==========================================
 // BACKROOMS: NO WAY OUT
 // ENDING + GAME OVER SCREENS
 // ==========================================

export function createScreens(options = {}) {

    const onResume = options.onResume || (() => {});
    const onMenu = options.onMenu || (() => {});

    // ======================================
    // SCREEN CONTAINER
    // ======================================

    function createOverlay(id) {

        const overlay = document.createElement("div");

        overlay.id = id;

        overlay.style.cssText = `
            position: fixed;
            inset: 0;
            width: 100%;
            height: 100%;
            background: #000;
            color: #fff;
            display: none;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            text-align: center;
            z-index: 10000;
            font-family: Arial, sans-serif;
            box-sizing: border-box;
        `;

        document.body.appendChild(overlay);

        return overlay;
    }

    // ======================================
    // GAME COMPLETE SCREEN
    // ======================================

    const endingScreen = createOverlay("endingScreen");

    endingScreen.innerHTML = `
        <h1 style="
            font-size: clamp(38px, 8vw, 76px);
            letter-spacing: 8px;
            margin: 0 0 20px;
        ">
            BACKROOMS
        </h1>

        <h2 style="
            font-size: clamp(17px, 3vw, 28px);
            font-weight: normal;
            letter-spacing: 5px;
            color: #aaa;
        ">
            MORE LEVELS COMING SOON
        </h2>
    `;

    // ======================================
    // GAME OVER SCREEN
    // ======================================

    const gameOverScreen = createOverlay("gameOverScreen");

    gameOverScreen.innerHTML = `
        <h1 style="
            font-size: clamp(45px, 9vw, 85px);
            color: #ff2222;
            letter-spacing: 5px;
            margin-bottom: 45px;
            text-shadow: 0 0 20px rgba(255,0,0,0.5);
        ">
            YOU LOST!
        </h1>

        <div style="
            display: flex;
            gap: 20px;
            flex-wrap: wrap;
            justify-content: center;
        ">
            <button id="deathResumeButton">RESUME</button>
            <button id="deathMenuButton">MENU</button>
        </div>
    `;

    // ======================================
    // BUTTON STYLING
    // ======================================

    const buttonStyle = `
        min-width: 150px;
        padding: 16px 28px;
        background: #181818;
        color: white;
        border: 2px solid #777;
        font-size: 18px;
        font-weight: bold;
        cursor: pointer;
        letter-spacing: 2px;
        transition: background 0.15s, border-color 0.15s;
    `;

    const resumeButton = gameOverScreen.querySelector(
        "#deathResumeButton"
    );

    const menuButton = gameOverScreen.querySelector(
        "#deathMenuButton"
    );

    resumeButton.style.cssText = buttonStyle;
    menuButton.style.cssText = buttonStyle;

    resumeButton.addEventListener("mouseenter", () => {
        resumeButton.style.background = "#333";
        resumeButton.style.borderColor = "#fff";
    });

    resumeButton.addEventListener("mouseleave", () => {
        resumeButton.style.background = "#181818";
        resumeButton.style.borderColor = "#777";
    });

    menuButton.addEventListener("mouseenter", () => {
        menuButton.style.background = "#333";
        menuButton.style.borderColor = "#fff";
    });

    menuButton.addEventListener("mouseleave", () => {
        menuButton.style.background = "#181818";
        menuButton.style.borderColor = "#777";
    });

    // ======================================
    // BUTTON ACTIONS
    // ======================================

    resumeButton.addEventListener("click", () => {
        hideAll();
        onResume();
    });

    menuButton.addEventListener("click", () => {
        hideAll();
        onMenu();
    });

    // ======================================
    // SCREEN FUNCTIONS
    // ======================================

    function hideAll() {

        endingScreen.style.display = "none";
        gameOverScreen.style.display = "none";

    }

    function showEnding() {

        hideAll();

        endingScreen.style.display = "flex";

        console.log("GAME COMPLETED");

    }

    function showGameOver() {

        hideAll();

        gameOverScreen.style.display = "flex";

        console.log("GAME OVER");

    }

    function hide() {
        hideAll();
    }

    return {
        showEnding,
        showGameOver,
        hide
    };

}
