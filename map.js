
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.module.js";

// ==========================================
// BACKROOMS: NO WAY OUT
// FOUR DISTINCT, FIXED LEVELS
// ==========================================

export const CELL = 5;
export const WALL_HEIGHT = 3.8;
export const PLAYER_START = { x: 1, z: 1 };

const SIZE = 21;

// ==========================================
// MAP BUILDING HELPERS
// ==========================================

function emptyGrid() {
    return Array.from({ length: SIZE }, (_, z) =>
        Array.from({ length: SIZE }, (_, x) =>
            x === 0 || z === 0 || x === SIZE - 1 || z === SIZE - 1
                ? "#"
                : "."
        )
    );
}

function horizontal(grid, z, x1, x2, gaps = []) {
    for (let x = x1; x <= x2; x++) {
        if (!gaps.includes(x)) grid[z][x] = "#";
    }
}

function vertical(grid, x, z1, z2, gaps = []) {
    for (let z = z1; z <= z2; z++) {
        if (!gaps.includes(z)) grid[z][x] = "#";
    }
}

function room(grid, x1, z1, x2, z2, doors = []) {
    for (let x = x1; x <= x2; x++) {
        if (!doors.includes(`top${x}`)) grid[z1][x] = "#";
        if (!doors.includes(`bottom${x}`)) grid[z2][x] = "#";
    }

    for (let z = z1; z <= z2; z++) {
        if (!doors.includes(`left${z}`)) grid[z][x1] = "#";
        if (!doors.includes(`right${z}`)) grid[z][x2] = "#";
    }
}

function finishMap(grid) {
    // Guaranteed fixed route from the starting area to the exit.
    // The rest of each map keeps its own architecture.
    for (let x = 1; x <= 18; x++) grid[1][x] = ".";
    for (let z = 1; z <= 18; z++) grid[z][18] = ".";

    grid[1][1] = ".";
    grid[18][18] = ".";

    return grid.map(row => row.join(""));
}

// ==========================================
// LEVEL 0 — THE LOBBY
// ORIGINAL LAYOUT PRESERVED
// ==========================================

const LEVEL_0 = [
    "#####################",
    "#.....#.............#",
    "#.....#.............#",
    "#.....#.......#.....#",
    "#.............#.....#",
    "###############.....#",
    "#.....#.............#",
    "#.....#.......#######",
    "#.....#.......#.....#",
    "#.....#.......#.....#",
    "#.....#####...#.....#",
    "#.............#.....#",
    "####..#########.....#",
    "#...................#",
    "#.....#########.....#",
    "#.....#.............#",
    "#.....#.......#####.#",
    "#.....#.......#.....#",
    "#.............#.....#",
    "#.............#.....#",
    "#####################"
];

// ==========================================
// LEVEL 1 — HABITABLE ZONE
// WAREHOUSE WITH STORAGE ROOMS
// ==========================================

function buildHabitableZone() {
    const g = emptyGrid();

    // Large warehouse divisions
    horizontal(g, 5, 2, 17, [5, 6, 13, 14]);
    horizontal(g, 11, 2, 17, [3, 4, 10, 11, 16]);
    horizontal(g, 16, 2, 17, [7, 8, 14, 15]);

    // Storage room dividers
    vertical(g, 5, 2, 4, [3]);
    vertical(g, 9, 6, 10, [8]);
    vertical(g, 14, 6, 10, [7, 10]);
    vertical(g, 4, 12, 15, [13]);
    vertical(g, 11, 12, 15, [14]);
    vertical(g, 16, 12, 15, [13]);

    // Smaller storage enclosures
    room(g, 2, 7, 4, 10, ["left8"]);
    room(g, 12, 2, 17, 4, ["bottom14"]);
    room(g, 7, 12, 9, 15, ["top8"]);

    return finishMap(g);
}

// ==========================================
// LEVEL 2 — PIPE DREAMS
// NARROW, WINDING MAINTENANCE CORRIDORS
// ==========================================

function buildPipeDreams() {
    const g = emptyGrid();

    // Long horizontal corridor dividers
    horizontal(g, 3, 2, 17, [3]);
    horizontal(g, 6, 2, 17, [15]);
    horizontal(g, 9, 2, 17, [5]);
    horizontal(g, 12, 2, 17, [16]);
    horizontal(g, 15, 2, 17, [8]);
    horizontal(g, 18, 2, 17, [13]);

    // Alternating vertical passages
    vertical(g, 4, 4, 8, [7]);
    vertical(g, 8, 2, 5, [4]);
    vertical(g, 12, 7, 11, [9]);
    vertical(g, 16, 4, 8, [6]);
    vertical(g, 3, 10, 14, [12]);
    vertical(g, 7, 13, 17, [15]);
    vertical(g, 11, 12, 17, [16]);
    vertical(g, 15, 13, 17, [14]);

    // Pipe-room barriers
    horizontal(g, 4, 9, 11, []);
    horizontal(g, 8, 6, 10, [8]);
    horizontal(g, 13, 12, 14, [13]);
    horizontal(g, 17, 2, 5, [4]);

    return finishMap(g);
}

// ==========================================
// LEVEL 3 — ELECTRICAL STATION
// LARGE MACHINERY CHAMBERS
// ==========================================

function buildElectricalStation() {
    const g = emptyGrid();

    // Main chamber divisions
    room(g, 2, 3, 8, 8, ["top4", "right5"]);
    room(g, 11, 3, 18, 8, ["top15", "left6"]);
    room(g, 2, 11, 8, 18, ["left14", "bottom5"]);
    room(g, 11, 11, 18, 18, ["right14", "bottom15"]);

    // Machinery islands
    room(g, 4, 5, 6, 7, ["top5"]);
    room(g, 13, 5, 16, 6, ["bottom14"]);
    room(g, 4, 13, 6, 16, ["right14"]);
    room(g, 13, 13, 16, 16, ["top14"]);

    // Additional electrical partitions
    vertical(g, 9, 3, 17, [4, 8, 12, 16]);
    horizontal(g, 9, 3, 17, [5, 9, 14]);
    horizontal(g, 19, 2, 17, [5, 12]);

    return finishMap(g);
}

const LEVEL_1 = buildHabitableZone();
const LEVEL_2 = buildPipeDreams();
const LEVEL_3 = buildElectricalStation();

// ==========================================
// LEVEL DEFINITIONS
// ==========================================

export const LEVELS = [
    {
        name: "THE LOBBY",
        map: LEVEL_0,
        exit: { x: 18, z: 18 },
        wallColor: 0x9c8e48,
        floorColor: 0x51452e,
        ceilingColor: 0x8b815c,
        lightColor: 0xffe9a8,
        lightIntensity: 0.8,
        lightDistance: 10,
        panelColor: 0xfff4c9
    },
    {
        name: "HABITABLE ZONE",
        map: LEVEL_1,
        exit: { x: 18, z: 18 },
        wallColor: 0x68645e,
        floorColor: 0x393939,
        ceilingColor: 0x55534f,
        lightColor: 0xd9e6ff,
        lightIntensity: 0.65,
        lightDistance: 12,
        panelColor: 0xdce8ff
    },
    {
        name: "PIPE DREAMS",
        map: LEVEL_2,
        exit: { x: 18, z: 18 },
        wallColor: 0x454b50,
        floorColor: 0x252b30,
        ceilingColor: 0x343b40,
        lightColor: 0x8bbdce,
        lightIntensity: 0.45,
        lightDistance: 9,
        panelColor: 0x9ac9dc
    },
    {
        name: "ELECTRICAL STATION",
        map: LEVEL_3,
        exit: { x: 18, z: 18 },
        wallColor: 0x454052,
        floorColor: 0x25212e,
        ceilingColor: 0x383344,
        lightColor: 0xc3a5ff,
        lightIntensity: 0.55,
        lightDistance: 11,
        panelColor: 0xd0b8ff
    }
];

// Original exports preserved.

export const MAP = LEVEL_0;
export const MAP_WIDTH = MAP[0].length;
export const MAP_DEPTH = MAP.length;

// ==========================================
// BLACK DISTORTION EXIT
// ==========================================

function createDistortionTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;

    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, 256, 256);

    const texture = new THREE.CanvasTexture(canvas);
    texture.encoding = THREE.sRGBEncoding;

    return texture;
}

function createExit(scene, level, mapWidth, mapDepth) {
    const gridX = level.exit.x;
    const gridZ = level.exit.z;

    const worldX = (gridX - mapWidth / 2 + 0.5) * CELL;
    const worldZ = (gridZ - mapDepth / 2 + 0.5) * CELL;

    const group = new THREE.Group();
    group.position.set(worldX, 0.04, worldZ);

    const texture = createDistortionTexture();

    const surface = new THREE.Mesh(
        new THREE.PlaneGeometry(4.7, 4.7),
        new THREE.MeshBasicMaterial({
            map: texture,
            side: THREE.DoubleSide
        })
    );

    surface.rotation.x = -Math.PI / 2;
    group.add(surface);

    scene.add(group);

    return {
        type: "floor",
        gridX,
        gridZ,
        x: worldX,
        z: worldZ,
        radius: 2.5,
        nextLevel: LEVELS.indexOf(level) + 1,
        mesh: group,
        texture
    };
}

// ==========================================
// CREATE LEVEL
// ==========================================

export function createLevel(scene, levelIndex = 0) {
    const level = LEVELS[levelIndex];

    if (!level) {
        console.error("INVALID LEVEL:", levelIndex);
        return [];
    }

    const map = level.map;
    const mapWidth = map[0].length;
    const mapDepth = map.length;

    const walls = [];

    const wallMaterial = new THREE.MeshStandardMaterial({
        color: level.wallColor,
        roughness: 0.95
    });

    const floorMaterial = new THREE.MeshStandardMaterial({
        color: level.floorColor,
        roughness: 1
    });

    const ceilingMaterial = new THREE.MeshStandardMaterial({
        color: level.ceilingColor,
        roughness: 0.9
    });

    // FLOOR
    const floor = new THREE.Mesh(
        new THREE.PlaneGeometry(mapWidth * CELL, mapDepth * CELL),
        floorMaterial
    );

    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // CEILING
    const ceiling = new THREE.Mesh(
        new THREE.PlaneGeometry(mapWidth * CELL, mapDepth * CELL),
        ceilingMaterial
    );

    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = WALL_HEIGHT;
    scene.add(ceiling);

    // WALLS
    const wallGeometry = new THREE.BoxGeometry(
        CELL,
        WALL_HEIGHT,
        CELL
    );

    for (let z = 0; z < mapDepth; z++) {
        for (let x = 0; x < mapWidth; x++) {
            if (map[z][x] !== "#") continue;

            const worldX = (x - mapWidth / 2 + 0.5) * CELL;
            const worldZ = (z - mapDepth / 2 + 0.5) * CELL;

            const wall = new THREE.Mesh(wallGeometry, wallMaterial);

            wall.position.set(
                worldX,
                WALL_HEIGHT / 2,
                worldZ
            );

            scene.add(wall);

            walls.push({
                minX: worldX - CELL / 2,
                maxX: worldX + CELL / 2,
                minZ: worldZ - CELL / 2,
                maxZ: worldZ + CELL / 2
            });
        }
    }

    // LEVEL-SPECIFIC LIGHTING
    const panelGeometry = new THREE.BoxGeometry(1.7, 0.08, 0.65);

    const panelMaterial = new THREE.MeshBasicMaterial({
        color: level.panelColor
    });

    for (let z = 0; z < mapDepth; z++) {
        for (let x = 0; x < mapWidth; x++) {
            if (map[z][x] !== ".") continue;

            // Different spacing for each level.
            const spacing = levelIndex === 0 ? 3 :
                levelIndex === 1 ? 5 :
                levelIndex === 2 ? 7 : 4;

            if (x % spacing !== 0 || z % spacing !== 0) continue;

            const worldX = (x - mapWidth / 2 + 0.5) * CELL;
            const worldZ = (z - mapDepth / 2 + 0.5) * CELL;

            const panel = new THREE.Mesh(
                panelGeometry,
                panelMaterial
            );

            panel.position.set(
                worldX,
                WALL_HEIGHT - 0.06,
                worldZ
            );

            scene.add(panel);

            const light = new THREE.PointLight(
                level.lightColor,
                level.lightIntensity,
                level.lightDistance
            );

            light.position.set(
                worldX,
                WALL_HEIGHT - 0.3,
                worldZ
            );

            scene.add(light);
        }
    }

    // FIXED BLACK EXIT
    walls.exit = createExit(
        scene,
        level,
        mapWidth,
        mapDepth
    );

    walls.levelIndex = levelIndex;
    walls.levelName = level.name;

    console.log("LOADED LEVEL:", level.name);
    console.log("MAP SIZE:", mapWidth, "x", mapDepth);
    console.log("FIXED EXIT:", walls.exit.x, walls.exit.z);

    return walls;
}
