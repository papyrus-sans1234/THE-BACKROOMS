
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.module.js";

export function createPlayer(camera, renderer, walls, startPosition) {

    const player = {
        position: startPosition.clone(),

        speed: 5,
        sprintSpeed: 8,
        radius: 0.35,

        velocityY: 0,
        gravity: 18,
        jumpPower: 6.5,
        grounded: true,

        yaw: 0,
        pitch: 0
    };

    const keys = {};
    let active = false;

    camera.position.copy(player.position);
    camera.rotation.order = "YXZ";

    // ======================================
    // KEYBOARD INPUT
    // ======================================

    document.addEventListener("keydown", event => {
        keys[event.code] = true;
    });

    document.addEventListener("keyup", event => {
        keys[event.code] = false;
    });

    // ======================================
    // CAMERA ROTATION
    // ======================================

    function rotateCamera(dx, dy) {

        if (!active) return;

        const sensitivity = 0.004;

        player.yaw -= dx * sensitivity;
        player.pitch -= dy * sensitivity;

        player.pitch = THREE.MathUtils.clamp(
            player.pitch,
            -1.45,
            1.45
        );

        camera.rotation.set(
            player.pitch,
            player.yaw,
            0
        );

    }

    // ======================================
    // PC MOUSE CAMERA
    // ======================================

    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    renderer.domElement.addEventListener("pointerdown", event => {

        if (!active) return;

        // Touchscreen camera movement is handled
        // ONLY by the right-side camera area.
        if (event.pointerType === "touch") return;

        dragging = true;

        lastX = event.clientX;
        lastY = event.clientY;

    });

    window.addEventListener("pointerup", () => {
        dragging = false;
    });

    window.addEventListener("pointermove", event => {

        if (!active || !dragging) return;

        // Ignore touch movement here.
        if (event.pointerType === "touch") return;

        const dx = event.clientX - lastX;
        const dy = event.clientY - lastY;

        lastX = event.clientX;
        lastY = event.clientY;

        rotateCamera(dx, dy);

    });

    // ======================================
    // MOBILE CAMERA
    // Receives movement ONLY from controls.js
    // right-side camera area.
    // ======================================

    document.addEventListener("mobileCameraMove", event => {

        if (!active) return;

        const movement = event.detail;

        if (!movement) return;

        rotateCamera(
            movement.deltaX,
            movement.deltaY
        );

    });

    // ======================================
    // WALL COLLISION
    // ======================================

    function collides(x, z) {

        for (const wall of walls) {

            if (
                x + player.radius > wall.minX &&
                x - player.radius < wall.maxX &&
                z + player.radius > wall.minZ &&
                z - player.radius < wall.maxZ
            ) {
                return true;
            }

        }

        return false;

    }

    // ======================================
    // MOVEMENT
    // ======================================

    function move(dx, dz) {

        const nextX = player.position.x + dx;

        if (!collides(nextX, player.position.z)) {
            player.position.x = nextX;
        }

        const nextZ = player.position.z + dz;

        if (!collides(player.position.x, nextZ)) {
            player.position.z = nextZ;
        }

    }

    // ======================================
    // PLAYER UPDATE
    // ======================================

    function update(delta) {

        if (!active) return;

        let forward = 0;
        let sideways = 0;

        if (keys["KeyW"] || keys["ArrowUp"]) forward++;
        if (keys["KeyS"] || keys["ArrowDown"]) forward--;

        if (keys["KeyD"] || keys["ArrowRight"]) sideways++;
        if (keys["KeyA"] || keys["ArrowLeft"]) sideways--;

        // Normalize diagonal movement.
        const length = Math.hypot(forward, sideways);

        if (length > 0) {
            forward /= length;
            sideways /= length;
        }

        // Sprint.
        const speed =
            keys["ShiftLeft"] || keys["ShiftRight"]
                ? player.sprintSpeed
                : player.speed;

        // Movement relative to camera yaw.
        const forwardX = -Math.sin(player.yaw);
        const forwardZ = -Math.cos(player.yaw);

        const rightX = Math.cos(player.yaw);
        const rightZ = -Math.sin(player.yaw);

        const dx = (
            forwardX * forward +
            rightX * sideways
        ) * speed * delta;

        const dz = (
            forwardZ * forward +
            rightZ * sideways
        ) * speed * delta;

        move(dx, dz);

        // ==================================
        // JUMP
        // ==================================

        if (keys["Space"] && player.grounded) {

            player.velocityY = player.jumpPower;
            player.grounded = false;

        }

        // ==================================
        // GRAVITY
        // ==================================

        if (!player.grounded) {

            player.velocityY -= player.gravity * delta;

            player.position.y += player.velocityY * delta;

            if (player.position.y <= 1.65) {

                player.position.y = 1.65;
                player.velocityY = 0;
                player.grounded = true;

            }

        }

        camera.position.copy(player.position);

    }

    // ======================================
    // ACTIVATE / DEACTIVATE CONTROLS
    // ======================================

    function setActive(value) {

        active = value;

        dragging = false;

        if (!value) {

            for (const key in keys) {
                keys[key] = false;
            }

        }

    }

    return {
        player,
        update,
        setActive
    };

}
