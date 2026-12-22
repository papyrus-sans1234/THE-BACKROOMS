
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.module.js";
import { ENEMY_ASSETS } from "./enemy-assets.js";

export function createEnemies(scene, player, walls, options = {}) {
    const enemies = [];
    const loader = new THREE.TextureLoader();

    const CELL = options.cell || 4;
    const MAP_WIDTH = options.mapWidth || 40;
    const MAP_DEPTH = options.mapDepth || 40;

    const settings = {
        speed: 3.5,
        detectionRange: 45,
        attackRange: 1.5,
        attackCooldown: 1.2,
        damage: 10,
        size: 2.5,
        collisionRadius: 0.55
    };

    let textures = [];

    const texturesReady = Promise.all(
        ENEMY_ASSETS.map(filename => new Promise(resolve => {
            loader.load(
                "./" + filename,
                texture => {
                    texture.encoding = THREE.sRGBEncoding;
                    console.log("ENEMY IMAGE LOADED:", filename);
                    resolve(texture);
                },
                undefined,
                () => {
                    console.error("FAILED TO LOAD ENEMY:", filename);
                    resolve(null);
                }
            );
        }))
    ).then(results => {
        textures = results.filter(Boolean);
        console.log("ENEMY TEXTURES READY:", textures.length);
        return textures.length;
    });

    function collides(x, z) {
        for (const wall of walls) {
            if (
                x + settings.collisionRadius > wall.minX &&
                x - settings.collisionRadius < wall.maxX &&
                z + settings.collisionRadius > wall.minZ &&
                z - settings.collisionRadius < wall.maxZ
            ) return true;
        }
        return false;
    }

    function createEnemy(position, config = {}) {
        const texture = textures.length
            ? textures[Math.floor(Math.random() * textures.length)]
            : null;

        const size = config.size || settings.size;

        const material = new THREE.MeshBasicMaterial({
            map: texture,
            color: texture ? 0xffffff : 0x222222,
            side: THREE.DoubleSide,
            transparent: true,
            alphaTest: 0.05
        });

        const geometry = new THREE.PlaneGeometry(size, size);
        const model = new THREE.Mesh(geometry, material);

        model.position.copy(position);
        model.position.y = size / 2;
        scene.add(model);

        const enemy = {
            model,
            speed: config.speed || settings.speed,
            damage: config.damage || settings.damage,
            attackTimer: 0,
            alive: true
        };

        enemies.push(enemy);
        return enemy;
    }

    function moveEnemy(enemy, dx, dz) {
        const x = enemy.model.position.x;
        const z = enemy.model.position.z;

        if (!collides(x + dx, z)) {
            enemy.model.position.x += dx;
        }

        if (!collides(enemy.model.position.x, z + dz)) {
            enemy.model.position.z += dz;
        }
    }

    async function spawnRandom(count = 8) {
        await texturesReady;

        let spawned = 0;
        let attempts = 0;

        while (spawned < count && attempts < count * 100) {
            attempts++;

            const gridX = Math.floor(Math.random() * MAP_WIDTH);
            const gridZ = Math.floor(Math.random() * MAP_DEPTH);

            const x = (gridX - MAP_WIDTH / 2 + 0.5) * CELL;
            const z = (gridZ - MAP_DEPTH / 2 + 0.5) * CELL;

            const distance = Math.hypot(
                x - player.position.x,
                z - player.position.z
            );

            if (distance < CELL * 5) continue;
            if (collides(x, z)) continue;

            createEnemy(new THREE.Vector3(x, 0, z), {
                speed: 3 + Math.random() * 2,
                damage: 8 + Math.floor(Math.random() * 8),
                size: 2.5
            });

            spawned++;
        }

        console.log("ENEMIES SPAWNED:", spawned);
        return spawned;
    }

    function update(delta) {
        for (const enemy of enemies) {
            if (!enemy.alive) continue;

            enemy.attackTimer -= delta;

            const dx = player.position.x - enemy.model.position.x;
            const dz = player.position.z - enemy.model.position.z;
            const distance = Math.hypot(dx, dz);

            if (distance > settings.detectionRange) continue;

            enemy.model.rotation.y = Math.atan2(dx, dz);

            if (distance <= settings.attackRange) {
                if (enemy.attackTimer <= 0) {
                    if (typeof options.onDamage === "function") {
                        options.onDamage(enemy.damage, enemy);
                    }
                    enemy.attackTimer = settings.attackCooldown;
                }
                continue;
            }

            const speed = enemy.speed * delta;

            moveEnemy(
                enemy,
                (dx / distance) * speed,
                (dz / distance) * speed
            );
        }
    }

    function removeEnemy(enemy) {
        if (!enemy || !enemy.alive) return;

        enemy.alive = false;
        scene.remove(enemy.model);

        enemy.model.geometry.dispose();
        enemy.model.material.dispose();

        const index = enemies.indexOf(enemy);
        if (index !== -1) enemies.splice(index, 1);
    }

    function clear() {
        for (const enemy of [...enemies]) {
            removeEnemy(enemy);
        }
    }

    return {
        enemies,
        createEnemy,
        spawnRandom,
        removeEnemy,
        update,
        clear
    };
}
