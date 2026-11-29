import * as THREE from
'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

// SCENE
const scene = new THREE.Scene();

scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 35, 180);

// CAMERA
const camera = new THREE.PerspectiveCamera(
    65,
    window.innerWidth / window.innerHeight,
    0.1,
    500
);

camera.position.set(0, 6, 12);

// RENDERER
const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;

document.body.appendChild(renderer.domElement);

// LIGHTING
const sunlight = new THREE.DirectionalLight(0xffffff, 3);

sunlight.position.set(-10, 20, 10);
sunlight.castShadow = true;
scene.add(sunlight);

scene.add(new THREE.HemisphereLight(0xffffff, 0x52734b, 2));

// MATERIALS
const roadMaterial = new THREE.MeshStandardMaterial({
    color: 0x292929,
    roughness: 0.9
});

const grassMaterial = new THREE.MeshStandardMaterial({
    color: 0x247c32
});

const whiteMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff
});

// GROUND
const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(300, 500),
    grassMaterial
);

ground.rotation.x = -Math.PI / 2;
ground.position.z = -100;
ground.receiveShadow = true;
scene.add(ground);

// ROAD
const road = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 500),
    roadMaterial
);

road.rotation.x = -Math.PI / 2;
road.position.y = 0.02;
road.position.z = -100;
road.receiveShadow = true;
scene.add(road);

// ROAD LINES
const roadLines = [];

for(let z = -250; z < 30; z += 12) {

    for(let x of [-2, 2]) {

        const line = new THREE.Mesh(
            new THREE.BoxGeometry(0.12, 0.025, 5),
            whiteMaterial
        );

        line.position.set(x, 0.05, z);
        scene.add(line);

        roadLines.push(line);
    }
}

// CAR CREATION
function createCar(color) {

    const car = new THREE.Group();

    const bodyMaterial = new THREE.MeshStandardMaterial({
        color: color,
        metalness: 0.6,
        roughness: 0.25
    });

    // Main body
    const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 0.55, 3.5),
        bodyMaterial
    );

    body.position.y = 0.7;
    body.castShadow = true;
    car.add(body);

    // Top cabin
    const cabin = new THREE.Mesh(
        new THREE.BoxGeometry(1.35, 0.65, 1.7),
        new THREE.MeshStandardMaterial({
            color: 0x172c40,
            metalness: 0.3,
            roughness: 0.15
        })
    );

    cabin.position.set(0, 1.25, -0.25);
    cabin.castShadow = true;
    car.add(cabin);

    // Wheels
    const wheelGeometry = new THREE.CylinderGeometry(
        0.38, 0.38, 0.25, 24
    );

    const wheelMaterial = new THREE.MeshStandardMaterial({
        color: 0x111111,
        roughness: 0.8
    });

    const wheels = [];

    for(let x of [-0.95, 0.95]) {

        for(let z of [-1.1, 1.1]) {

            const wheel = new THREE.Mesh(
                wheelGeometry,
                wheelMaterial
            );

            wheel.rotation.z = Math.PI / 2;
            wheel.position.set(x, 0.4, z);

            car.add(wheel);
            wheels.push(wheel);
        }
    }

    // Headlights
    const lightMaterial = new THREE.MeshBasicMaterial({
        color: 0xffffcc
    });

    for(let x of [-0.58, 0.58]) {

        const light = new THREE.Mesh(
            new THREE.BoxGeometry(0.35, 0.15, 0.08),
            lightMaterial
        );

        light.position.set(x, 0.8, 1.77);
        car.add(light);
    }

    car.userData.wheels = wheels;

    return car;
}

// PLAYER
const player = createCar(0x00aaff);

player.position.set(0, 0, 5);
scene.add(player);

// TREES
function createTree(x, z) {

    const tree = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.2, 1.5),
        new THREE.MeshStandardMaterial({
            color: 0x654321
        })
    );

    trunk.position.y = 0.75;
    tree.add(trunk);

    const leaves = new THREE.Mesh(
        new THREE.ConeGeometry(1.1, 3, 8),
        new THREE.MeshStandardMaterial({
            color: 0x08752a
        })
    );

    leaves.position.y = 2.5;
    tree.add(leaves);

    tree.position.set(x, 0, z);
    scene.add(tree);

    return tree;
}

const trees = [];

for(let z = -240; z < 30; z += 15) {

    trees.push(createTree(-10, z));
    trees.push(createTree(10, z));
}

// MOUNTAINS
function createMountain(x, z, size) {

    const mountain = new THREE.Mesh(
        new THREE.ConeGeometry(size, size * 2, 5),
        new THREE.MeshStandardMaterial({
            color: 0x657b70,
            roughness: 1
        })
    );

    mountain.position.set(x, size, z);
    scene.add(mountain);
}

for(let i = 0; i < 12; i++) {

    createMountain(
        i % 2 === 0 ? -35 : 35,
        -i * 35,
        10 + Math.random() * 10
    );
}

// ENEMY CARS
const enemies = [];

function spawnEnemy() {

    const enemy = createCar(
        [0xff2222, 0xffcc00, 0xffffff, 0x9900ff][
            Math.floor(Math.random() * 4)
        ]
    );

    const lanes = [-4, 0, 4];

    enemy.position.set(
        lanes[Math.floor(Math.random() * 3)],
        0,
        -180
    );

    scene.add(enemy);
    enemies.push(enemy);
}

// GAME VARIABLES
let running = false;
let score = 0;
let speed = 0;
let spawnTimer = 0;

const keys = {};

window.addEventListener("keydown", e => {
    keys[e.key.toLowerCase()] = true;
});

window.addEventListener("keyup", e => {
    keys[e.key.toLowerCase()] = false;
});

// START GAME
function startGame() {

    enemies.forEach(e => scene.remove(e));
    enemies.length = 0;

    player.position.set(0, 0, 5);

    score = 0;
    speed = 0;
    spawnTimer = 0;

    running = true;

    document.getElementById("menu").classList.add("hidden");
    document.getElementById("gameover").classList.add("hidden");
}

document.getElementById("start").onclick = startGame;
document.getElementById("restart").onclick = startGame;

// GAME OVER
function gameOver() {

    running = false;

    document.getElementById("finalScore").textContent =
        Math.floor(score);

    document.getElementById("gameover").classList.remove("hidden");
}

// ANIMATION
const clock = new THREE.Clock();

function animate() {

    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);

    if(running) {

        // ACCELERATION
        if(keys["w"] || keys["arrowup"]) {
            speed = Math.min(speed + 15 * delta, 55);
        } else {
            speed = Math.max(speed - 5 * delta, 20);
        }

        if(keys["s"] || keys["arrowdown"]) {
            speed = Math.max(speed - 30 * delta, 0);
        }

        // STEERING
        if(keys["a"] || keys["arrowleft"]) {
            player.position.x -= 9 * delta;
            player.rotation.z = 0.12;
        }
        else if(keys["d"] || keys["arrowright"]) {
            player.position.x += 9 * delta;
            player.rotation.z = -0.12;
        }
        else {
            player.rotation.z *= 0.9;
        }

        player.position.x = THREE.MathUtils.clamp(
            player.position.x, -4.5, 4.5
        );

        // ROAD MOVEMENT
        roadLines.forEach(line => {

            line.position.z += speed * delta;

            if(line.position.z > 15) {
                line.position.z = -260;
            }
        });

        // TREE MOVEMENT
        trees.forEach(tree => {

            tree.position.z += speed * delta;

            if(tree.position.z > 20) {
                tree.position.z = -240;
            }
        });

        // ENEMY SPAWNING
        spawnTimer += delta;

        if(spawnTimer > 1.8) {
            spawnEnemy();
            spawnTimer = 0;
        }

        // ENEMY MOVEMENT
        enemies.forEach((enemy, index) => {

            enemy.position.z += speed * delta * 0.8;

            const distanceX = Math.abs(
                player.position.x - enemy.position.x
            );

            const distanceZ = Math.abs(
                player.position.z - enemy.position.z
            );

            if(distanceX < 1.5 && distanceZ < 2.5) {
                gameOver();
            }

            if(enemy.position.z > 20) {

                scene.remove(enemy);
                enemies.splice(index, 1);

                score += 100;
            }
        });

        // WHEEL ROTATION
        player.userData.wheels.forEach(wheel => {
            wheel.rotation.x += speed * delta;
        });

        // SCORE
        score += speed * delta;

        document.getElementById("score").textContent =
            Math.floor(score);

        document.getElementById("speed").textContent =
            Math.floor(speed * 4);

    }

    // CAMERA FOLLOW
    camera.position.x +=
        (player.position.x * 0.4 - camera.position.x) * 0.05;

    camera.position.y = 6;
    camera.position.z = 12;

    camera.lookAt(
        player.position.x * 0.25,
        0.5,
        -3
    );

    renderer.render(scene, camera);
}

animate();

// RESPONSIVE SCREEN
window.addEventListener("resize", () => {

    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );
});