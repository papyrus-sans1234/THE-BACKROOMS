
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.module.js";

import {
    createLevel,
    CELL,
    MAP_WIDTH,
    MAP_DEPTH,
    PLAYER_START,
    LEVELS
} from "./map.js";

import { createPlayer } from "./logic.js";
import { createInventory } from "./player.js";
import { createItems } from "./items.js";
import { createEnemies } from "./enemies.js";
import { createSoundtrack } from "./soundtrack.js";
import { createScreens } from "./screens.js";
import { createDeviceControls } from "./controls.js";

// ==========================================
// BACKROOMS: NO WAY OUT
// MAIN ENGINE
// ==========================================

console.log("BACKROOMS MAIN ENGINE LOADING");

const container = document.getElementById("gameContainer");

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x82764a);
scene.fog = new THREE.FogExp2(0x82764a, 0.025);

// ==========================================
// CAMERA
// ==========================================

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    150
);

// ==========================================
// RENDERER
// ==========================================

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 1.5)
);

renderer.outputEncoding = THREE.sRGBEncoding;
renderer.shadowMap.enabled = false;

container.appendChild(renderer.domElement);

// ==========================================
// LIGHTING
// ==========================================

scene.add(new THREE.AmbientLight(0xffffff, 0.18));

scene.add(
    new THREE.HemisphereLight(
        0xc9bd85,
        0x302719,
        0.25
    )
);

// ==========================================
// LEVEL STATE
// ==========================================

let currentLevel = 0;
let mapObjects = [];
let transitionCooldown = 0;
let transitioning = false;

const ENEMIES_PER_LEVEL = 8;

// ==========================================
// GAME STATE
// ==========================================

let gameStarted = false;
let gamePaused = false;
let playerDead = false;
let gameEnded = false;

let deviceControls = null;

const startScreen = document.getElementById("startScreen");
const pauseScreen = document.getElementById("pauseScreen");
const status = document.getElementById("status");

// ==========================================
// MAP CREATION
// ==========================================

function buildMap(levelIndex) {

    const previousObjects = new Set(scene.children);

    const newWalls = createLevel(scene, levelIndex);

    mapObjects = scene.children.filter(
        object => !previousObjects.has(object)
    );

    return newWalls;
}

let walls = buildMap(currentLevel);

console.log("LEVEL LOADED:", LEVELS[currentLevel].name);

// ==========================================
// PLAYER INITIALIZATION
// ==========================================

function getPlayerStart() {

    return new THREE.Vector3(
        (PLAYER_START.x - MAP_WIDTH / 2 + 0.5) * CELL,
        1.65,
        (PLAYER_START.z - MAP_DEPTH / 2 + 0.5) * CELL
    );

}

const startPosition = getPlayerStart();

const controls = createPlayer(
    camera,
    renderer,
    walls,
    startPosition
);

const player = controls.player;

// ==========================================
// INVENTORY
// ==========================================

console.log("INITIALIZING INVENTORY");

const inventory = createInventory();

console.log("INVENTORY SYSTEM ONLINE");

// ==========================================
// WORLD ITEMS
// ==========================================

console.log("INITIALIZING WORLD ITEMS");

const itemSystem = createItems(
    scene,
    inventory,
    player
);

console.log("PROCEDURAL ITEMS ONLINE");

// ==========================================
// HEALTH
// ==========================================

const MAX_HEALTH = 100;
let health = MAX_HEALTH;

const healthUI = document.createElement("div");

healthUI.style.cssText = `
    position: fixed;
    top: 20px;
    left: 20px;
    z-index: 900;
    color: white;
    font-family: Arial, sans-serif;
    font-size: 18px;
    font-weight: bold;
    text-shadow: 2px 2px 4px black;
    pointer-events: none;
`;

document.body.appendChild(healthUI);

function updateHealth() {
    healthUI.textContent = "HP: " + health + "/" + MAX_HEALTH;
}

updateHealth();

// ==========================================
// DAMAGE EFFECT
// ==========================================

const damageOverlay = document.createElement("div");

damageOverlay.style.cssText = `
    position: fixed;
    inset: 0;
    background: rgba(255, 0, 0, 0.35);
    opacity: 0;
    pointer-events: none;
    z-index: 800;
`;

document.body.appendChild(damageOverlay);

let damageFlashTimer = 0;

// ==========================================
// ENEMY SYSTEM
// ==========================================

console.log("INITIALIZING ENEMY SYSTEM");

let enemySystem = null;

// ==========================================
// SOUNDTRACK SYSTEM
// ==========================================

console.log("INITIALIZING SOUNDTRACK");

const soundtrack = createSoundtrack();

console.log("SOUNDTRACK SYSTEM ONLINE");

// ==========================================
// SCREEN ACTIONS
// ==========================================

function requestGamePointerLock() {

    // Mobile devices do not use pointer lock.
    if (
        deviceControls &&
        deviceControls.getDevice() === "mobile"
    ) return;

    try {

        if (renderer.domElement.requestPointerLock) {
            renderer.domElement.requestPointerLock();
        }

    } catch (error) {

        console.warn("Mouse lock unavailable:", error);

    }

}

// ==========================================
// DEATH SCREEN RESUME
// ==========================================

function resumeAfterDeath() {
    window.location.reload();
}

// ==========================================
// RETURN TO MAIN MENU
// ==========================================

function returnToMenu() {

    console.log("RETURNING TO MAIN MENU");

    window.location.reload();

}

// ==========================================
// SCREEN SYSTEM
// ==========================================

const screens = createScreens({

    onResume: resumeAfterDeath,

    onMenu: returnToMenu

});

// ==========================================
// PLAYER DAMAGE
// ==========================================

function takeDamage(amount) {

    if (playerDead || gamePaused || gameEnded) return;

    health = Math.max(0, health - amount);

    damageFlashTimer = 0.2;

    updateHealth();

    console.log("PLAYER HIT:", amount);
    console.log("REMAINING HP:", health);

    if (health <= 0) {

        playerDead = true;
        gamePaused = true;

        controls.setActive(false);
        itemSystem.setActive(false);

        if (deviceControls) {
            deviceControls.setGameActive(false);
        }

        soundtrack.setPaused(true);

        pauseScreen.classList.add("hidden");

        status.textContent = "STATUS: YOU LOST";

        damageOverlay.style.opacity = "0";

        screens.showGameOver();

        if (document.exitPointerLock) {
            document.exitPointerLock();
        }

        console.log("PLAYER DIED");

    }

}

// ==========================================
// CREATE ENEMY SYSTEM
// ==========================================

enemySystem = createEnemies(
    scene,
    player,
    walls,
    {
        cell: CELL,
        mapWidth: MAP_WIDTH,
        mapDepth: MAP_DEPTH,
        onDamage: takeDamage
    }
);

// ==========================================
// ENEMY SPAWNING
// ==========================================

function spawnLevelEnemies() {

    enemySystem.clear();

    enemySystem.spawnRandom(ENEMIES_PER_LEVEL);

    console.log(ENEMIES_PER_LEVEL + " ENEMIES PER LEVEL");

}

spawnLevelEnemies();

// ==========================================
// MAP CLEANUP
// ==========================================

function disposeMapObjects() {

    for (const object of mapObjects) {

        scene.remove(object);

        if (object.traverse) {

            object.traverse(child => {

                if (child.geometry) {
                    child.geometry.dispose();
                }

                if (child.material) {

                    const materials = Array.isArray(child.material)
                        ? child.material
                        : [child.material];

                    for (const material of materials) {

                        if (material.map) {
                            material.map.dispose();
                        }

                        material.dispose();

                    }

                }

            });

        }

    }

    mapObjects = [];

}

// ==========================================
// LEVEL TRANSITION
// ==========================================

function changeLevel(nextLevel) {

    if (
        transitioning ||
        playerDead ||
        gameEnded ||
        gamePaused
    ) return;

    // ======================================
    // FINAL LEVEL COMPLETED
    // ======================================

    if (nextLevel >= LEVELS.length) {

        console.log("ALL CURRENT LEVELS COMPLETED");

        gameEnded = true;
        gamePaused = true;

        controls.setActive(false);
        itemSystem.setActive(false);

        if (deviceControls) {
            deviceControls.setGameActive(false);
        }

        soundtrack.setPaused(true);

        status.textContent = "STATUS: ALL LEVELS COMPLETED";

        if (document.exitPointerLock) {
            document.exitPointerLock();
        }

        screens.showEnding();

        return;
    }

    if (nextLevel < 0) return;

    transitioning = true;

    console.log("ENTERING LEVEL:", nextLevel);

    status.textContent = "STATUS: REALITY SHIFTING...";

    controls.setActive(false);
    itemSystem.setActive(false);

    if (deviceControls) {
        deviceControls.setGameActive(false);
    }

    enemySystem.clear();

    disposeMapObjects();

    currentLevel = nextLevel;

    soundtrack.setLevel(currentLevel);

    const newWalls = buildMap(currentLevel);

    walls.splice(0, walls.length, ...newWalls);

    walls.exit = newWalls.exit;
    walls.levelIndex = newWalls.levelIndex;
    walls.levelName = newWalls.levelName;

    const spawn = getPlayerStart();

    player.position.copy(spawn);

    player.velocityY = 0;
    player.grounded = true;

    player.yaw = 0;
    player.pitch = 0;

    camera.position.copy(player.position);
    camera.rotation.set(0, 0, 0);

    spawnLevelEnemies();

    const level = LEVELS[currentLevel];

    console.log("NOW EXPLORING:", level.name);

    status.textContent = "STATUS: " + level.name;

    controls.setActive(true);
    itemSystem.setActive(true);

    if (deviceControls) {
        deviceControls.setGameActive(true);
    }

    transitionCooldown = 2;

    transitioning = false;

}

// ==========================================
// DISTORTED EXIT DETECTION
// ==========================================

function checkExit() {

    if (!walls.exit) return;

    const exit = walls.exit;

    const dx = player.position.x - exit.x;
    const dz = player.position.z - exit.z;

    const distance = Math.hypot(dx, dz);

    if (distance <= exit.radius) {

        console.log("DISTORTED REALITY FOUND");

        changeLevel(currentLevel + 1);

    }

}

// ==========================================
// START GAME
// ==========================================

function startGame() {

    if (playerDead || gameEnded) return;

    console.log("STARTING GAME");

    gameStarted = true;
    gamePaused = false;

    controls.setActive(true);
    itemSystem.setActive(true);

    if (deviceControls) {
        deviceControls.setGameActive(true);
    }

    soundtrack.start();

    startScreen.classList.add("hidden");
    pauseScreen.classList.add("hidden");

    status.textContent = "STATUS: EXPLORING";

    requestGamePointerLock();

}

// ==========================================
// PAUSE GAME
// ==========================================

function pauseGame() {

    if (
        !gameStarted ||
        gamePaused ||
        playerDead ||
        gameEnded
    ) return;

    gamePaused = true;

    controls.setActive(false);
    itemSystem.setActive(false);

    if (deviceControls) {
        deviceControls.setGameActive(false);
    }

    soundtrack.setPaused(true);

    pauseScreen.classList.remove("hidden");

    status.textContent = "STATUS: PAUSED";

}

// ==========================================
// NORMAL RESUME
// ==========================================

function resumeGame() {

    if (playerDead || gameEnded) return;

    gamePaused = false;

    controls.setActive(true);
    itemSystem.setActive(true);

    if (deviceControls) {
        deviceControls.setGameActive(true);
    }

    soundtrack.setPaused(false);

    pauseScreen.classList.add("hidden");

    status.textContent = "STATUS: EXPLORING";

    requestGamePointerLock();

}

// ==========================================
// BUTTONS
// ==========================================

document.getElementById("startButton").addEventListener(
    "click",
    startGame
);

document.getElementById("resumeButton").addEventListener(
    "click",
    resumeGame
);

// ==========================================
// POINTER LOCK
// ==========================================

document.addEventListener("pointerlockchange", function() {

    // Losing pointer lock is normal on mobile.
    if (
        deviceControls &&
        deviceControls.getDevice() === "mobile"
    ) return;

    if (
        gameStarted &&
        document.pointerLockElement !== renderer.domElement &&
        !gamePaused &&
        !playerDead &&
        !gameEnded
    ) {

        pauseGame();

    }

});

document.addEventListener("pointerlockerror", function() {

    console.warn("Pointer lock failed.");

});

// ==========================================
// ESCAPE KEY
// ==========================================

document.addEventListener("keydown", function(event) {

    if (event.code === "Escape" && gameStarted) {

        if (!gamePaused && !playerDead && !gameEnded) {
            pauseGame();
        }

    }

});

// ==========================================
// ITEM DROP SYSTEM
// Q = DROP SELECTED ITEM
// ==========================================

document.addEventListener("keydown", function(event) {

    if (event.code !== "KeyQ") return;
    if (event.repeat) return;

    if (!gameStarted || gamePaused || playerDead || gameEnded) return;

    const selectedItem = inventory.getSelectedItem();

    if (!selectedItem) {

        console.log("NOTHING TO DROP");
        return;

    }

    const worldItem = itemSystem.items.find(
        function(item) {
            return item.id === selectedItem.id;
        }
    );

    if (!worldItem) {

        console.warn("DROP FAILED: WORLD ITEM NOT FOUND");
        return;

    }

    inventory.removeSelectedItem();

    const direction = new THREE.Vector3();

    camera.getWorldDirection(direction);

    direction.y = 0;
    direction.normalize();

    worldItem.model.position.set(
        player.position.x + direction.x * 1.3,
        0.45,
        player.position.z + direction.z * 1.3
    );

    worldItem.collected = false;
    worldItem.baseY = 0.45;
    worldItem.floatOffset = Math.random() * Math.PI * 2;

    scene.add(worldItem.model);

    console.log("DROPPED ITEM:", selectedItem.name);

});

// ==========================================
// GAME LOOP
// ==========================================

const clock = new THREE.Clock();

function animate() {

    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);

    if (gameStarted && !gamePaused && !playerDead && !gameEnded) {

        controls.update(delta);

        itemSystem.update(delta);

        enemySystem.update(delta);

        soundtrack.update(
            player,
            enemySystem.enemies
        );

        if (transitionCooldown > 0) {
            transitionCooldown -= delta;
        }

        if (transitionCooldown <= 0 && !transitioning) {
            checkExit();
        }

        if (damageFlashTimer > 0) {

            damageFlashTimer -= delta;
            damageOverlay.style.opacity = "1";

        } else {

            damageOverlay.style.opacity = "0";

        }

    }

    renderer.render(scene, camera);

}

animate();

// ==========================================
// WINDOW RESIZE
// ==========================================

window.addEventListener("resize", function() {

    camera.aspect = window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

});

// ==========================================
// READY
// ==========================================

console.log("INVENTORY SYSTEM ONLINE");
console.log("PROCEDURAL ITEMS ONLINE");
console.log("ITEM DROP SYSTEM ONLINE");
console.log("ENEMY AI ONLINE");
console.log("8 ENEMIES PER LEVEL");
console.log("LEVEL TRANSITIONS ONLINE");
console.log("DYNAMIC SOUNDTRACK ONLINE");
console.log("ENDING SCREEN ONLINE");
console.log("GAME OVER SCREEN ONLINE");

// ==========================================
// DEVICE SELECTION
// ==========================================

// Hide the normal start menu until a device is chosen.
startScreen.classList.add("hidden");

deviceControls = createDeviceControls();

const deviceSelectionScreen =
    document.getElementById("deviceSelectScreen");

if (deviceSelectionScreen) {

    const selectionObserver = new MutationObserver(() => {

        if (deviceSelectionScreen.style.display === "none") {

            startScreen.classList.remove("hidden");

            selectionObserver.disconnect();

        }

    });

    selectionObserver.observe(deviceSelectionScreen, {
        attributes: true,
        attributeFilter: ["style"]
    });

}

// Hide loading screen only after device selection is ready.
const loadingScreen = document.getElementById("loadingScreen");

if (loadingScreen) {
    loadingScreen.style.display = "none";
}

console.log("DEVICE SELECTION ONLINE");
console.log("ALL SYSTEMS READY");
console.log("YEAH ITS ALL GOOD");
