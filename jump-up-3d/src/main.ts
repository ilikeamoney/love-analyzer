import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import { PhysicsWorld } from './PhysicsWorld';
import { Player, CameraMode } from './Player';
import { LevelGenerator, STAGES } from './LevelGenerator';
import { Boss } from './Boss';
import { Projectile } from './Projectile';

class Game {
    private scene: THREE.Scene;
    private camera: THREE.PerspectiveCamera;
    private renderer: THREE.WebGLRenderer;
    private physicsWorld: PhysicsWorld;
    private player: Player;
    private levelGenerator: LevelGenerator;
    private boss: Boss | null = null;
    private projectiles: Projectile[] = [];

    private heightUI: HTMLElement;
    private stageUI: HTMLElement;
    private playerHPUI: HTMLElement;
    private bossUI: HTMLElement;
    private bossHPBar: HTMLElement;

    private clock = new THREE.Clock();

    constructor() {
        // Scene setup
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x87ceeb);
        this.scene.fog = new THREE.Fog(0x87ceeb, 20, 150);

        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.shadowMap.enabled = true;
        document.body.appendChild(this.renderer.domElement);

        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);

        const sun = new THREE.DirectionalLight(0xffffff, 0.8);
        sun.position.set(10, 50, 10);
        sun.castShadow = true;
        sun.shadow.camera.left = -100;
        sun.shadow.camera.right = 100;
        sun.shadow.camera.top = 100;
        sun.shadow.camera.bottom = -100;
        sun.shadow.mapSize.set(2048, 2048);
        this.scene.add(sun);

        // Physics
        this.physicsWorld = new PhysicsWorld();

        // Level
        this.levelGenerator = new LevelGenerator(this.scene, this.physicsWorld.world);
        this.levelGenerator.generate(30);

        // Player
        this.player = new Player(this.scene, this.physicsWorld.world, this.camera);

        // UI
        this.heightUI = document.getElementById('height')!;
        this.stageUI = document.getElementById('stage-name')!;
        this.playerHPUI = document.getElementById('player-hp')!;
        this.bossUI = document.getElementById('boss-ui')!;
        this.bossHPBar = document.getElementById('boss-hp')!;

        // Events
        window.addEventListener('resize', () => this.onWindowResize());
        document.addEventListener('click', () => {
            if (document.getElementById('menu')!.style.display !== 'flex') {
                document.body.requestPointerLock();
            }
        });

        window.addEventListener('warp-stage', (e: any) => {
            this.warpToStage(e.detail);
        });

        this.animate();
    }

    private warpToStage(index: number) {
        this.levelGenerator.setStage(index);
        this.player.body.position.set(0, 5, 0);
        this.player.body.velocity.set(0, 0, 0);
        this.stageUI.innerText = STAGES[index].name;
        
        if (index === 5) {
            this.spawnBoss();
        } else {
            this.removeBoss();
        }
    }

    private spawnBoss() {
        if (!this.boss) {
            this.boss = new Boss(this.scene, this.physicsWorld.world, this.player);
            this.bossUI.style.display = 'block';
        }
    }

    private removeBoss() {
        if (this.boss) {
            this.scene.remove(this.boss.mesh);
            this.boss = null;
            this.bossUI.style.display = 'none';
        }
    }

    private onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    private handleCombat(deltaTime: number) {
        // Fire projectile
        if ((this.player as any).input.attack) {
            // Cooldown check could be added here
            const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
            const pos = new THREE.Vector3().copy(this.player.body.position as any).add(dir.clone().multiplyScalar(1));
            this.projectiles.push(new Projectile(this.scene, this.physicsWorld.world, pos, dir));
            (this.player as any).input.attack = false;
        }

        // Update projectiles
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const p = this.projectiles[i];
            p.update(deltaTime);

            if (!p.isAlive()) {
                this.projectiles.splice(i, 1);
                continue;
            }

            // Boss collision
            if (this.boss && this.boss.hp > 0) {
                const dist = p.mesh.position.distanceTo(this.boss.mesh.position);
                if (dist < 5) {
                    this.boss.takeDamage(100);
                    p.destroy();
                    this.projectiles.splice(i, 1);
                }
            }
        }

        // Update Boss HP UI
        if (this.boss) {
            const percent = (this.boss.hp / 2000) * 100;
            this.bossHPBar.style.width = `${Math.max(0, percent)}%`;
        }
    }

    private animate() {
        requestAnimationFrame(() => this.animate());
        const deltaTime = this.clock.getDelta();

        this.physicsWorld.update(deltaTime);
        this.player.update(deltaTime);

        // Update Height & Stage Goal
        const h = Math.max(0, Math.floor(this.player.body.position.y));
        this.heightUI.innerText = `Height: ${h}m`;

        const config = STAGES[this.levelGenerator.currentStageIndex];
        if (this.player.body.position.y > config.goalHeight && this.levelGenerator.currentStageIndex < 5) {
            this.warpToStage(this.levelGenerator.currentStageIndex + 1);
        }

        // UI Update
        this.playerHPUI.innerText = "HP: " + "♥".repeat(this.player.hp);

        // Combat
        this.handleCombat(deltaTime);

        // Boss Update
        if (this.boss) {
            this.boss.update(deltaTime);
        }

        // Infinite generation check (for platform stages)
        if (this.levelGenerator.currentStageIndex < 5 && this.player.body.position.y > this.levelGenerator.currentHeight - 30) {
            this.levelGenerator.generate(20);
        }

        this.renderer.render(this.scene, this.camera);
    }
}

new Game();
