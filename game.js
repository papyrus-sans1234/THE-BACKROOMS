
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.module.js";

// ==========================================
// BACKROOMS: NO WAY OUT
// FIXED LEVEL 0
// ==========================================

const container = document.getElementById("gameContainer");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xc9b978);
scene.fog = new THREE.FogExp2(0xc9b978, 0.012);

const camera = new THREE.PerspectiveCamera(
    75,
    innerWidth / innerHeight,
    0.1,
    150
);

camera.rotation.order = "YXZ";

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.shadowMap.enabled = false;

container.appendChild(renderer.domElement);

// ==========================================
// FIXED LEVEL 0 MAP
// # = WALL
// . = WALKABLE
// ==========================================

const MAP = [
    "#############",
    "#...........#",
    "#..###..###.#",
    "#..#......#.#",
    "#..#.####.#.#",
    "#....#....#.#",
    "####.#.##.#.#",
    "#....#....#.#",
    "#.####.##.#.#",
    "#......#....#",
    "#.####.#.##.#",
    "#...........#",
    "#############"
];

const CELL = 5.2;
const HEIGHT = 3.8;
const THICKNESS = 0.25;
const GRID = MAP.length;

const PLAYER_RADIUS = 0.35;
const GRAVITY = 18;
const JUMP_POWER = 6.5;

const walls = [];
const keys = {};

let gameStarted = false;
let grounded = true;
let velocityY = 0;
let yaw = 0;
let pitch = 0;
let moveSpeed = 4.5;

// ==========================================
// PLAYER
// ==========================================

const player = {
    position: new THREE.Vector3(
        -((GRID - 1) / 2) * CELL + CELL,
        1.65,
        -((GRID - 1) / 2) * CELL + CELL
    )
};

camera.position.copy(player.position);

// ==========================================
// LIGHTING
// ==========================================

scene.add(new THREE.AmbientLight(0xffffff, 0.65));

scene.add(
    new THREE.HemisphereLight(
        0xffefbd,
        0x655b36,
        0.8
    )
);

// ==========================================
// MATERIALS
// ==========================================

const wallMaterial = new THREE.MeshStandardMaterial({
    color: 0xd2c477,
    roughness: 0.95
});

const carpetMaterial = new THREE.MeshStandardMaterial({
    color: 0x827448,
    roughness: 1
});

const ceilingMaterial = new THREE.MeshStandardMaterial({
    color: 0xd6c995,
    roughness: 0.9
});

const wallGeometry = new THREE.BoxGeometry(1, 1, 1);

// ==========================================
// FLOOR
// ==========================================

const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(100, 100),
    carpetMaterial
);

floor.rotation.x = -Math.PI / 2;
scene.add(floor);

// ==========================================
// CEILING
// ==========================================

const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(100, 100),
    ceilingMaterial
);

ceiling.rotation.x = Math.PI / 2;
ceiling.position.y = HEIGHT;

scene.add(ceiling);

// ==========================================
// WALL CREATION
// ==========================================

function addWall(x, z, width, depth) {

    const wall = new THREE.Mesh(
        wallGeometry,
        wallMaterial
    );

    wall.position.set(
        x,
        HEIGHT / 2,
        z
    );

    wall.scale.set(
        width,
        HEIGHT,
        depth
    );

    scene.add(wall);

    walls.push({
        minX: x - width / 2,
        maxX: x + width / 2,
        minZ: z - depth / 2,
        maxZ: z + depth / 2
    });
}

// ==========================================
// BUILD FIXED MAP
// ==========================================

function isWall(x, z) {

    if (
        z < 0 ||
        z >= GRID ||
        x < 0 ||
        x >= GRID
    ) {
        return true;
    }

    return MAP[z][x] === "#";
}

function buildLevel() {

    for (let z = 0; z < GRID; z++) {

        for (let x = 0; x < GRID; x++) {

            if (MAP[z][x] === "#") continue;

            const px = (x - 6) * CELL;
            const pz = (z - 6) * CELL;

            // NORTH
            if (isWall(x, z - 1)) {
                addWall(
                    px,
                    pz - CELL / 2,
                    CELL,
                    THICKNESS
                );
            }

            // SOUTH
            if (isWall(x, z + 1)) {
                addWall(
                    px,
                    pz + CELL / 2,
                    CELL,
                    THICKNESS
                );
            }

            // EAST
            if (isWall(x + 1, z)) {
                addWall(
                    px + CELL / 2,
                    pz,
                    THICKNESS,
                    CELL
                );
            }

            // WEST
            if (isWall(x - 1, z)) {
                addWall(
                    px - CELL / 2,
                    pz,
                    THICKNESS,
                    CELL
                );
            }
        }
    }
}

buildLevel();

// ==========================================
// FLUORESCENT LIGHTS
// ==========================================

const panelMaterial = new THREE.MeshBasicMaterial({
    color: 0xfff4c9
});

const panelGeometry = new THREE.BoxGeometry(
    1.7,
    0.08,
    0.65
);

for (let z = 0; z < GRID; z++) {

    for (let x = 0; x < GRID; x++) {

        if (MAP[z][x] !== ".") continue;

        if (x % 2 !== 0 || z % 2 !== 0) continue;

        const px = (x - 6) * CELL;
        const pz = (z - 6) * CELL;

        const panel = new THREE.Mesh(
            panelGeometry,
            panelMaterial
        );

        panel.position.set(
            px,
            HEIGHT - 0.06,
            pz
        );

        scene.add(panel);

        const light = new THREE.PointLight(
            0xffe9a8,
            1.5,
            13
        );

        light.position.set(
            px,
            HEIGHT - 0.3,
            pz
        );

        scene.add(light);
    }
}

// ==========================================
// COLLISION
// ==========================================

function collides(x, z) {

    for (const wall of walls) {

        if (
            x + PLAYER_RADIUS > wall.minX &&
            x - PLAYER_RADIUS < wall.maxX &&
            z + PLAYER_RADIUS > wall.minZ &&
            z - PLAYER_RADIUS < wall.maxZ
        ) {
            return true;
        }
    }

    return false;
}

function movePlayer(dx, dz) {

    const nextX = player.position.x + dx;

    if (!collides(nextX, player.position.z)) {
        player.position.x = nextX;
    }

    const nextZ = player.position.z + dz;

    if (!collides(player.position.x, nextZ)) {
        player.position.z = nextZ;
    }
}

// ==========================================
// KEYBOARD
// ==========================================

document.addEventListener("keydown", event => {

    keys[event.code] = true;

    if (
        event.code === "Space" &&
        grounded &&
        gameStarted &&
        document.pointerLockElement === renderer.domElement
    ) {
        velocityY = JUMP_POWER;
        grounded = false;
    }
});

document.addEventListener("keyup", event => {
    keys[event.code] = false;
});

// ==========================================
// MOUSE CAMERA
// ==========================================

document.addEventListener("mousemove", event => {

    if (document.pointerLockElement !== renderer.domElement) {
        return;
    }

    yaw -= event.movementX * 0.002;
    pitch -= event.movementY * 0.002;

    pitch = Math.max(
        -Math.PI / 2 + 0.05,
        Math.min(Math.PI / 2 - 0.05, pitch)
    );

    camera.rotation.set(pitch, yaw, 0);
});

// ==========================================
// START / PAUSE
// ==========================================

const startScreen = document.getElementById("startScreen");
const pauseScreen = document.getElementById("pauseScreen");

function startGame() {

    renderer.domElement.requestPointerLock();
}

document.getElementById("startButton").onclick = startGame;
document.getElementById("resumeButton").onclick = startGame;

document.addEventListener("pointerlockchange", () => {

    const locked =
        document.pointerLockElement === renderer.domElement;

    if (locked) {

        gameStarted = true;

        startScreen.classList.add("hidden");
        pauseScreen.classList.add("hidden");

        document.getElementById("status").textContent =
            "STATUS: EXPLORING";

    } else if (gameStarted) {

        pauseScreen.classList.remove("hidden");

        document.getElementById("status").textContent =
            "STATUS: PAUSED";
    }
});

// ==========================================
// GAME LOOP
// ==========================================

const clock = new THREE.Clock();

function update(delta) {

    if (
        !gameStarted ||
        document.pointerLockElement !== renderer.domElement
    ) {
        return;
    }

    moveSpeed =
        keys["ShiftLeft"] || keys["ShiftRight"]
            ? 8
            : 4.5;

    let forward = 0;
    let sideways = 0;

    if (keys["KeyW"]) forward++;
    if (keys["KeyS"]) forward--;
    if (keys["KeyD"]) sideways++;
    if (keys["KeyA"]) sideways--;

    const length = Math.hypot(forward, sideways);

    if (length > 0) {

        forward /= length;
        sideways /= length;

        const dx = (
            -Math.sin(yaw) * forward +
            Math.cos(yaw) * sideways
        ) * moveSpeed * delta;

        const dz = (
            -Math.cos(yaw) * forward -
            Math.sin(yaw) * sideways
        ) * moveSpeed * delta;

        movePlayer(dx, dz);
    }

    // GRAVITY

    if (!grounded) {

        velocityY -= GRAVITY * delta;

        player.position.y += velocityY * delta;

        if (player.position.y <= 1.65) {

            player.position.y = 1.65;
            velocityY = 0;
            grounded = true;
        }
    }

    camera.position.copy(player.position);
}

function animate() {

    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);

    update(delta);

    renderer.render(scene, camera);
}

animate();

// ==========================================
// RESIZE
// ==========================================

window.addEventListener("resize", () => {

    camera.aspect = innerWidth / innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(innerWidth, innerHeight);
});

// ==========================================
// READY
// ==========================================

document.getElementById("loadingScreen").style.display = "none";

console.log("BACKROOMS: NO WAY OUT");
console.log("FIXED LEVEL 0 LOADED");
console.log("GAME ENGINE READY");
