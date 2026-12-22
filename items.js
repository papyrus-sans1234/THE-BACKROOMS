
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.module.js";

import {
    MAP,
    CELL,
    MAP_WIDTH,
    MAP_DEPTH,
    PLAYER_START
} from "./map.js";

// ==========================================
// BACKROOMS - PROCEDURAL ITEM SYSTEM
// ==========================================

console.log("ITEM SYSTEM LOADING");

const ITEM_TYPES = [
    { name: "FLASHLIGHT", type: "flashlight", weight: 3 },
    { name: "BATTERY", type: "battery", weight: 5 },
    { name: "OLD KEY", type: "key", weight: 3 },
    { name: "MYSTERIOUS NOTE", type: "note", weight: 4 },
    { name: "FIRST AID KIT", type: "medkit", weight: 2 },
    { name: "COIN", type: "coin", weight: 4 }
];

const MIN_ITEMS = 12;
const MAX_ITEMS = 18;
const PICKUP_DISTANCE = 2.2;

// ==========================================
// GRID TO WORLD POSITION
// ==========================================

function gridToWorld(x, z) {

    return {
        x: (x - MAP_WIDTH / 2 + 0.5) * CELL,
        z: (z - MAP_DEPTH / 2 + 0.5) * CELL
    };

}

// ==========================================
// RANDOM ITEM TYPE
// ==========================================

function randomItemType() {

    const totalWeight = ITEM_TYPES.reduce(
        (sum, item) => sum + item.weight,
        0
    );

    let random = Math.random() * totalWeight;

    for (const item of ITEM_TYPES) {

        random -= item.weight;

        if (random <= 0) {
            return item;
        }

    }

    return ITEM_TYPES[0];

}

// ==========================================
// ITEM MODELS
// ==========================================

function createItemModel(type) {

    const group = new THREE.Group();

    const materials = {
        dark: new THREE.MeshStandardMaterial({
            color: 0x222222,
            roughness: 0.8
        }),

        metal: new THREE.MeshStandardMaterial({
            color: 0xaaaaaa,
            metalness: 0.7,
            roughness: 0.3
        }),

        yellow: new THREE.MeshStandardMaterial({
            color: 0xe5c34a,
            roughness: 0.5
        }),

        white: new THREE.MeshStandardMaterial({
            color: 0xe8e3d5,
            roughness: 0.9
        }),

        red: new THREE.MeshStandardMaterial({
            color: 0xb52d25,
            roughness: 0.7
        }),

        green: new THREE.MeshStandardMaterial({
            color: 0x3caa65,
            roughness: 0.6
        })
    };

    // FLASHLIGHT
    if (type === "flashlight") {

        const body = new THREE.Mesh(
            new THREE.CylinderGeometry(0.13, 0.16, 0.75, 12),
            materials.dark
        );

        body.rotation.z = Math.PI / 2;

        group.add(body);

        const head = new THREE.Mesh(
            new THREE.CylinderGeometry(0.19, 0.15, 0.18, 12),
            materials.metal
        );

        head.rotation.z = Math.PI / 2;
        head.position.x = 0.42;

        group.add(head);

    }

    // BATTERY
    else if (type === "battery") {

        const body = new THREE.Mesh(
            new THREE.CylinderGeometry(0.16, 0.16, 0.55, 12),
            materials.green
        );

        group.add(body);

        const cap = new THREE.Mesh(
            new THREE.CylinderGeometry(0.07, 0.07, 0.08, 10),
            materials.metal
        );

        cap.position.y = 0.31;

        group.add(cap);

    }

    // OLD KEY
    else if (type === "key") {

        const ring = new THREE.Mesh(
            new THREE.TorusGeometry(0.2, 0.055, 8, 16),
            materials.yellow
        );

        ring.position.x = -0.18;

        group.add(ring);

        const shaft = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, 0.07, 0.07),
            materials.yellow
        );

        shaft.position.x = 0.22;

        group.add(shaft);

        const tooth = new THREE.Mesh(
            new THREE.BoxGeometry(0.07, 0.16, 0.07),
            materials.yellow
        );

        tooth.position.set(0.38, -0.08, 0);

        group.add(tooth);

    }

    // MYSTERIOUS NOTE
    else if (type === "note") {

        const paper = new THREE.Mesh(
            new THREE.BoxGeometry(0.65, 0.85, 0.035),
            materials.white
        );

        group.add(paper);

    }

    // FIRST AID KIT
    else if (type === "medkit") {

        const box = new THREE.Mesh(
            new THREE.BoxGeometry(0.65, 0.4, 0.5),
            materials.red
        );

        group.add(box);

        const crossVertical = new THREE.Mesh(
            new THREE.BoxGeometry(0.12, 0.27, 0.035),
            materials.white
        );

        crossVertical.position.z = 0.27;

        group.add(crossVertical);

        const crossHorizontal = new THREE.Mesh(
            new THREE.BoxGeometry(0.3, 0.12, 0.035),
            materials.white
        );

        crossHorizontal.position.z = 0.27;

        group.add(crossHorizontal);

    }

    // COIN
    else if (type === "coin") {

        const coin = new THREE.Mesh(
            new THREE.CylinderGeometry(0.22, 0.22, 0.07, 20),
            materials.yellow
        );

        coin.rotation.x = Math.PI / 2;

        group.add(coin);

    }

    return group;

}

// ==========================================
// CREATE ITEM
// ==========================================

function createItem(scene, type, gridX, gridZ, index) {

    const position = gridToWorld(gridX, gridZ);

    const model = createItemModel(type.type);

    model.position.set(
        position.x,
        0.45,
        position.z
    );

    scene.add(model);

    return {
        id: "world_item_" + index,
        name: type.name,
        type: type.type,
        model,
        baseY: 0.45,
        rotationSpeed: 0.5 + Math.random() * 1.2,
        floatSpeed: 1.5 + Math.random() * 1.5,
        floatOffset: Math.random() * Math.PI * 2,
        collected: false
    };

}

// ==========================================
// PROCEDURAL SPAWN LOCATIONS
// ==========================================

function generateSpawnLocations() {

    const locations = [];

    for (let z = 0; z < MAP_DEPTH; z++) {

        for (let x = 0; x < MAP_WIDTH; x++) {

            if (MAP[z][x] !== ".") continue;

            const distanceFromStart = Math.hypot(
                x - PLAYER_START.x,
                z - PLAYER_START.z
            );

            // Don't spawn items directly at the player.
            if (distanceFromStart < 3) continue;

            locations.push({ x, z });

        }

    }

    // Shuffle locations.
    for (let i = locations.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [locations[i], locations[j]] =
            [locations[j], locations[i]];

    }

    return locations;

}

// ==========================================
// ITEM SYSTEM
// ==========================================

export function createItems(scene, inventory, player) {

    console.log("GENERATING PROCEDURAL ITEMS");

    const items = [];

    let active = false;

    const locations = generateSpawnLocations();

    const itemCount = Math.min(
        locations.length,
        MIN_ITEMS + Math.floor(
            Math.random() * (MAX_ITEMS - MIN_ITEMS + 1)
        )
    );

    for (let i = 0; i < itemCount; i++) {

        const location = locations[i];

        const type = randomItemType();

        const item = createItem(
            scene,
            type,
            location.x,
            location.z,
            i
        );

        items.push(item);

    }

    console.log("SPAWNED ITEMS:", items.length);

    // ======================================
    // PICKUP PROMPT
    // ======================================

    const prompt = document.createElement("div");

    prompt.id = "itemPickupPrompt";

    prompt.style.cssText = `
        position: fixed;
        left: 50%;
        top: 62%;
        transform: translateX(-50%);
        padding: 10px 16px;
        background: rgba(0,0,0,0.8);
        color: white;
        font-family: Arial, sans-serif;
        font-size: 14px;
        border: 1px solid #aaa;
        border-radius: 5px;
        pointer-events: none;
        display: none;
        z-index: 900;
        text-align: center;
    `;

    document.body.appendChild(prompt);

    let nearestItem = null;

    // ======================================
    // FIND NEAREST ITEM
    // ======================================

    function findNearestItem() {

        if (!player || !player.position) return null;

        let nearest = null;
        let nearestDistance = PICKUP_DISTANCE;

        for (const item of items) {

            if (item.collected) continue;

            const dx = player.position.x - item.model.position.x;
            const dz = player.position.z - item.model.position.z;

            const distance = Math.hypot(dx, dz);

            if (distance < nearestDistance) {

                nearestDistance = distance;
                nearest = item;

            }

        }

        return nearest;

    }

    // ======================================
    // PICK UP ITEM
    // ======================================

    function pickupItem() {

        if (!active || !nearestItem) return;

        const success = inventory.addItem({
            id: nearestItem.id,
            name: nearestItem.name,
            type: nearestItem.type
        });

        if (!success) {

            prompt.textContent = "INVENTORY FULL!";
            return;

        }

        nearestItem.collected = true;

        scene.remove(nearestItem.model);

        prompt.textContent =
            "PICKED UP: " + nearestItem.name;

        prompt.style.display = "block";

        console.log("ITEM COLLECTED:", nearestItem.name);

        nearestItem = null;

    }

    // ======================================
    // E KEY INTERACTION
    // ======================================

    function onKeyDown(event) {

        if (event.code !== "KeyE") return;

        if (event.repeat) return;

        pickupItem();

    }

    document.addEventListener("keydown", onKeyDown);

    // ======================================
    // UPDATE
    // ======================================

    let elapsed = 0;

    function update(delta) {

        if (!active) return;

        elapsed += delta;

        nearestItem = findNearestItem();

        for (const item of items) {

            if (item.collected) continue;

            item.model.rotation.y +=
                delta * item.rotationSpeed;

            item.model.position.y =
                item.baseY +
                Math.sin(
                    elapsed * item.floatSpeed +
                    item.floatOffset
                ) * 0.12;

        }

        if (nearestItem) {

            prompt.textContent =
                "PRESS E TO PICK UP: " + nearestItem.name;

            prompt.style.display = "block";

        } else {

            prompt.style.display = "none";

        }

    }

    // ======================================
    // ACTIVE STATE
    // ======================================

    function setActive(value) {

        active = value;

        if (!active) {
            nearestItem = null;
            prompt.style.display = "none";
        }

    }

    // ======================================
    // CLEANUP
    // ======================================

    function dispose() {

        document.removeEventListener("keydown", onKeyDown);

        for (const item of items) {

            scene.remove(item.model);

            item.model.traverse(object => {

                if (object.isMesh) {

                    object.geometry.dispose();

                    if (Array.isArray(object.material)) {
                        object.material.forEach(material => material.dispose());
                    } else {
                        object.material.dispose();
                    }

                }

            });

        }

        prompt.remove();

    }

    return {
        items,
        update,
        setActive,
        dispose
    };

}
