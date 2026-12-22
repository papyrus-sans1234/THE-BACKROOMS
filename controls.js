
export function createDeviceControls() {

    let device = null;
    let gameActive = false;

    const heldKeys = new Set();

    let cameraTouchId = null;
    let lastCameraX = 0;
    let lastCameraY = 0;

    // ======================================
    // STYLES
    // ======================================

    const style = document.createElement("style");

    style.textContent = `
        #deviceSelectScreen {
            position: fixed;
            inset: 0;
            z-index: 20000;
            background: black;
            color: white;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            font-family: Arial, sans-serif;
            text-align: center;
        }

        #deviceSelectScreen h1 {
            font-size: clamp(35px, 8vw, 65px);
            letter-spacing: 7px;
        }

        #deviceSelectScreen p {
            color: #aaa;
        }

        .deviceChoice {
            width: 220px;
            padding: 18px;
            margin: 9px;
            background: #191919;
            color: white;
            border: 2px solid #777;
            font-size: 17px;
        }

        #mobileControls {
            position: fixed;
            inset: 0;
            z-index: 5000;
            display: none;
            pointer-events: none;
            touch-action: none;
            user-select: none;
        }

        /* LEFT MOVEMENT JOYSTICK */

        #mobileJoystick {
            position: absolute;
            left: 20px;
            bottom: 25px;
            width: 120px;
            height: 120px;
            border: 3px solid rgba(255,255,255,.6);
            border-radius: 50%;
            background: rgba(0,0,0,.4);
            pointer-events: auto;
            touch-action: none;
        }

        #joystickKnob {
            position: absolute;
            width: 52px;
            height: 52px;
            left: 50%;
            top: 50%;
            transform: translate(-50%,-50%);
            border-radius: 50%;
            background: rgba(220,220,220,.8);
            border: 2px solid white;
        }

        /* RIGHT CAMERA AREA */

        #cameraTouchArea {
            position: absolute;
            top: 0;
            right: 0;
            width: 55%;
            height: 100%;
            pointer-events: none;
            touch-action: none;
            display: none;
        }

        #cameraTouchArea.active {
            display: block;
            pointer-events: auto;
        }

        /* ACTION BUTTONS */

        #mobileActionButtons {
            position: absolute;
            right: 15px;
            bottom: 20px;
            display: grid;
            grid-template-columns: repeat(3, 56px);
            gap: 8px;
            pointer-events: auto;
        }

        .mobileAction {
            width: 56px;
            height: 56px;
            border-radius: 50%;
            border: 2px solid #aaa;
            background: rgba(15,15,15,.85);
            color: white;
            font-size: 10px;
            font-weight: bold;
            touch-action: none;
        }

        .mobileAction:active {
            background: #777;
        }

        @media(max-width:500px) {
            #mobileJoystick {
                width: 105px;
                height: 105px;
                left: 12px;
                bottom: 18px;
            }

            #mobileActionButtons {
                right: 10px;
                bottom: 15px;
                grid-template-columns: repeat(3, 50px);
                gap: 6px;
            }

            .mobileAction {
                width: 50px;
                height: 50px;
                font-size: 9px;
            }
        }
    `;

    document.head.appendChild(style);

    // ======================================
    // DEVICE SELECTION
    // ======================================

    const selection = document.createElement("div");

    selection.id = "deviceSelectScreen";

    selection.innerHTML = `
        <h1>BACKROOMS</h1>
        <p>SELECT YOUR DEVICE</p>

        <button class="deviceChoice" id="selectPC">
            PC / KEYBOARD
        </button>

        <button class="deviceChoice" id="selectMobile">
            MOBILE / TOUCH
        </button>
    `;

    document.body.appendChild(selection);

    // ======================================
    // MOBILE UI
    // ======================================

    const mobileUI = document.createElement("div");

    mobileUI.id = "mobileControls";

    mobileUI.innerHTML = `
        <div id="cameraTouchArea"></div>

        <div id="mobileJoystick">
            <div id="joystickKnob"></div>
        </div>

        <div id="mobileActionButtons">

            <button class="mobileAction" data-key="ShiftLeft">
                SHIFT
            </button>

            <button class="mobileAction" data-key="KeyE">
                E
            </button>

            <button class="mobileAction" data-key="KeyQ">
                Q
            </button>

            <button class="mobileAction" data-key="Escape">
                ESC
            </button>

            <button class="mobileAction" data-key="Space">
                SPACE
            </button>

        </div>
    `;

    document.body.appendChild(mobileUI);

    const cameraArea =
        mobileUI.querySelector("#cameraTouchArea");

    // ======================================
    // KEY SIMULATION
    // ======================================

    function pressKey(code) {

        if (heldKeys.has(code)) return;

        heldKeys.add(code);

        document.dispatchEvent(
            new KeyboardEvent("keydown", {
                code,
                bubbles: true
            })
        );

    }

    function releaseKey(code) {

        if (!heldKeys.has(code)) return;

        heldKeys.delete(code);

        document.dispatchEvent(
            new KeyboardEvent("keyup", {
                code,
                bubbles: true
            })
        );

    }

    function releaseAll() {

        for (const code of [...heldKeys]) {
            releaseKey(code);
        }

    }

    // ======================================
    // DEVICE SELECTION
    // ======================================

    function chooseDevice(type) {

        device = type;

        selection.style.display = "none";

        mobileUI.style.display =
            type === "mobile" ? "block" : "none";

        setGameActive(false);

        console.log("DEVICE SELECTED:", type);

    }

    selection.querySelector("#selectPC")
        .addEventListener("click", () => chooseDevice("pc"));

    selection.querySelector("#selectMobile")
        .addEventListener("click", () => chooseDevice("mobile"));

    // ======================================
    // JOYSTICK
    // ======================================

    const joystick =
        mobileUI.querySelector("#mobileJoystick");

    const knob =
        mobileUI.querySelector("#joystickKnob");

    let joystickPointer = null;

    const joystickKeys = [
        "KeyW",
        "KeyA",
        "KeyS",
        "KeyD"
    ];

    function updateJoystick(event) {

        const rect = joystick.getBoundingClientRect();

        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        let dx = event.clientX - centerX;
        let dy = event.clientY - centerY;

        const maxDistance = rect.width * 0.34;
        const distance = Math.hypot(dx, dy);

        if (distance > maxDistance) {

            dx = dx / distance * maxDistance;
            dy = dy / distance * maxDistance;

        }

        knob.style.left = `calc(50% + ${dx}px)`;
        knob.style.top = `calc(50% + ${dy}px)`;

        if (dy < -12) pressKey("KeyW");
        else releaseKey("KeyW");

        if (dy > 12) pressKey("KeyS");
        else releaseKey("KeyS");

        if (dx < -12) pressKey("KeyA");
        else releaseKey("KeyA");

        if (dx > 12) pressKey("KeyD");
        else releaseKey("KeyD");

    }

    function resetJoystick() {

        joystickPointer = null;

        knob.style.left = "50%";
        knob.style.top = "50%";

        joystickKeys.forEach(releaseKey);

    }

    joystick.addEventListener("pointerdown", event => {

        if (!gameActive || device !== "mobile") return;

        event.preventDefault();

        joystickPointer = event.pointerId;

        joystick.setPointerCapture(event.pointerId);

        updateJoystick(event);

    });

    joystick.addEventListener("pointermove", event => {

        if (event.pointerId !== joystickPointer) return;

        updateJoystick(event);

    });

    joystick.addEventListener("pointerup", resetJoystick);
    joystick.addEventListener("pointercancel", resetJoystick);
    joystick.addEventListener("lostpointercapture", resetJoystick);

    // ======================================
    // CAMERA TOUCH AREA
    // ======================================

    cameraArea.addEventListener("pointerdown", event => {

        if (!gameActive || device !== "mobile") return;

        event.preventDefault();

        cameraTouchId = event.pointerId;

        lastCameraX = event.clientX;
        lastCameraY = event.clientY;

        cameraArea.setPointerCapture(event.pointerId);

    });

    cameraArea.addEventListener("pointermove", event => {

        if (!gameActive) return;

        if (event.pointerId !== cameraTouchId) return;

        event.preventDefault();

        const deltaX = event.clientX - lastCameraX;
        const deltaY = event.clientY - lastCameraY;

        lastCameraX = event.clientX;
        lastCameraY = event.clientY;

        // Send camera movement to logic.js.
        document.dispatchEvent(
            new CustomEvent("mobileCameraMove", {
                detail: {
                    deltaX,
                    deltaY
                }
            })
        );

    });

    function stopCameraTouch() {

        cameraTouchId = null;

    }

    cameraArea.addEventListener("pointerup", stopCameraTouch);
    cameraArea.addEventListener("pointercancel", stopCameraTouch);
    cameraArea.addEventListener("lostpointercapture", stopCameraTouch);

    // ======================================
    // ACTION BUTTONS
    // ======================================

    mobileUI.querySelectorAll(".mobileAction").forEach(button => {

        const code = button.dataset.key;

        button.addEventListener("pointerdown", event => {

            if (!gameActive || device !== "mobile") return;

            event.preventDefault();

            button.setPointerCapture(event.pointerId);

            pressKey(code);

        });

        function release() {
            releaseKey(code);
        }

        button.addEventListener("pointerup", release);
        button.addEventListener("pointercancel", release);
        button.addEventListener("lostpointercapture", release);

    });

    // ======================================
    // GAME ACTIVE STATE
    // ======================================

    function setGameActive(value) {

        gameActive = value;

        if (device !== "mobile") return;

        if (value) {

            cameraArea.classList.add("active");

        } else {

            cameraArea.classList.remove("active");

            stopCameraTouch();
            resetJoystick();
            releaseAll();

        }

    }

    // ======================================
    // CLEANUP
    // ======================================

    function destroy() {

        releaseAll();

        selection.remove();
        mobileUI.remove();
        style.remove();

    }

    return {
        getDevice: () => device,
        setGameActive,
        destroy
    };

}
