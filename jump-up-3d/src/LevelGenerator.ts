import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export interface StageConfig {
    name: string;
    goalHeight: number;
    platformColor: number;
    platformSize: number;
    fogColor: number;
}

export const STAGES: StageConfig[] = [
    { name: "Stage 1: Meadow", goalHeight: 50, platformColor: 0x228b22, platformSize: 3, fogColor: 0x87ceeb },
    { name: "Stage 2: Desert", goalHeight: 100, platformColor: 0xedc9af, platformSize: 2.5, fogColor: 0xffa07a },
    { name: "Stage 3: Ice", goalHeight: 150, platformColor: 0xafeeee, platformSize: 2, fogColor: 0xe0ffff },
    { name: "Stage 4: Volcano", goalHeight: 200, platformColor: 0x8b0000, platformSize: 1.8, fogColor: 0x2f4f4f },
    { name: "Stage 5: Void", goalHeight: 250, platformColor: 0x4b0082, platformSize: 1.5, fogColor: 0x000000 },
    { name: "Boss Arena", goalHeight: 1000, platformColor: 0x333333, platformSize: 20, fogColor: 0x111111 }
];

export class LevelGenerator {
    private scene: THREE.Scene;
    private world: CANNON.World;
    private platforms: { mesh: THREE.Mesh, body: CANNON.Body }[] = [];
    private lastPos = new THREE.Vector3(0, 0, 0);
    public currentHeight = 0;
    
    private maxJumpDist = 6;
    private maxJumpHeight = 3.5;

    public currentStageIndex = 0;

    constructor(scene: THREE.Scene, world: CANNON.World) {
        this.scene = scene;
        this.world = world;
        this.resetLevel();
    }

    public resetLevel() {
        // Cleanup old platforms
        this.platforms.forEach(p => {
            this.scene.remove(p.mesh);
            this.world.removeBody(p.body);
        });
        this.platforms = [];
        this.lastPos.set(0, 0, 0);
        this.currentHeight = 0;

        // Start platform
        this.createPlatform(0, -1, 0, 10, 1, 10, 0x555555);
    }

    public setStage(index: number) {
        this.currentStageIndex = index;
        this.resetLevel();
        this.generate(30);
        
        // Update fog and background
        const config = STAGES[index];
        this.scene.background = new THREE.Color(config.fogColor);
        if (this.scene.fog instanceof THREE.Fog) {
            this.scene.fog.color.set(config.fogColor);
        }
    }

    private createPlatform(x: number, y: number, z: number, w: number, h: number, d: number, color: number) {
        const geometry = new THREE.BoxGeometry(w, h, d);
        const material = new THREE.MeshPhongMaterial({ color: color });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(x, y, z);
        mesh.receiveShadow = true;
        this.scene.add(mesh);

        const shape = new CANNON.Box(new CANNON.Vec3(w/2, h/2, d/2));
        const body = new CANNON.Body({
            mass: 0,
            position: new CANNON.Vec3(x, y, z),
            shape: shape
        });
        this.world.addBody(body);
        
        this.platforms.push({ mesh, body });
        return mesh;
    }

    generate(count: number) {
        if (this.currentStageIndex === 5) {
            // Boss arena: Just one huge platform
            if (this.platforms.length < 2) {
                this.createPlatform(0, 0, 0, 40, 1, 40, 0x222222);
                this.currentHeight = 1;
            }
            return;
        }

        const config = STAGES[this.currentStageIndex];

        for (let i = 0; i < count; i++) {
            const difficulty = Math.min(1, this.currentHeight / config.goalHeight);
            
            const dist = 3 + (this.maxJumpDist - 3) * difficulty * Math.random();
            const angle = Math.random() * Math.PI * 2;
            
            const dx = Math.cos(angle) * dist;
            const dz = Math.sin(angle) * dist;
            const dy = 1 + (this.maxJumpHeight - 1) * Math.random();

            const newX = this.lastPos.x + dx;
            const newY = this.lastPos.y + dy;
            const newZ = this.lastPos.z + dz;

            const size = config.platformSize - (config.platformSize * 0.5 * difficulty);
            
            this.createPlatform(newX, newY, newZ, size, 0.5, size, config.platformColor);
            this.lastPos.set(newX, newY, newZ);
            this.currentHeight = newY;
            
            if (this.currentHeight >= config.goalHeight) {
                // Goal platform
                this.createPlatform(newX, newY + 2, newZ, 5, 0.5, 5, 0xffff00);
                break;
            }
        }
    }
}
