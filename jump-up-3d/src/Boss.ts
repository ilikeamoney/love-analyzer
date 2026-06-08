import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class Boss {
    public mesh: THREE.Mesh;
    public hp = 2000;
    private scene: THREE.Scene;
    private world: CANNON.World;
    private player: any;
    
    private meteors: { mesh: THREE.Mesh, shadow: THREE.Mesh, time: number, pos: THREE.Vector3 }[] = [];
    private attackTimer = 0;
    private readonly ATTACK_COOLDOWN = 2;

    constructor(scene: THREE.Scene, world: CANNON.World, player: any) {
        this.scene = scene;
        this.world = world;
        this.player = player;

        const geometry = new THREE.BoxGeometry(5, 10, 5);
        const material = new THREE.MeshPhongMaterial({ color: 0xff0000 });
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.set(0, 5, -15);
        this.scene.add(this.mesh);
    }

    update(deltaTime: number) {
        if (this.hp <= 0) {
            this.scene.remove(this.mesh);
            return;
        }

        this.attackTimer += deltaTime;
        if (this.attackTimer >= this.ATTACK_COOLDOWN) {
            this.spawnMeteor();
            this.attackTimer = 0;
        }

        this.updateMeteors(deltaTime);
    }

    private spawnMeteor() {
        const x = (Math.random() - 0.5) * 30;
        const z = (Math.random() - 0.5) * 30;
        const pos = new THREE.Vector3(x, 0.1, z);

        // Shadow indicator
        const shadowGeo = new THREE.CircleGeometry(3, 32);
        const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.5 });
        const shadow = new THREE.Mesh(shadowGeo, shadowMat);
        shadow.rotation.x = -Math.PI / 2;
        shadow.position.copy(pos);
        this.scene.add(shadow);

        // Meteor visual (descending)
        const meteorGeo = new THREE.SphereGeometry(1, 16, 16);
        const meteorMat = new THREE.MeshPhongMaterial({ color: 0xff4500 });
        const meteor = new THREE.Mesh(meteorGeo, meteorMat);
        meteor.position.set(x, 20, z);
        this.scene.add(meteor);

        this.meteors.push({ mesh: meteor, shadow, time: 2, pos });
    }

    private updateMeteors(deltaTime: number) {
        for (let i = this.meteors.length - 1; i >= 0; i--) {
            const m = this.meteors[i];
            m.time -= deltaTime;
            
            // Descent
            m.mesh.position.y -= deltaTime * 10;

            if (m.time <= 0) {
                // Impact
                this.checkHit(m.pos);
                this.scene.remove(m.mesh);
                this.scene.remove(m.shadow);
                this.meteors.splice(i, 1);
            }
        }
    }

    private checkHit(pos: THREE.Vector3) {
        const playerPos = this.player.body.position;
        const dist = Math.sqrt(Math.pow(playerPos.x - pos.x, 2) + Math.pow(playerPos.z - pos.z, 2));
        if (dist < 3 && Math.abs(playerPos.y - pos.y) < 2) {
            this.player.takeDamage();
        }
    }

    public takeDamage(amount: number) {
        this.hp -= amount;
        if (this.hp <= 0) {
            alert("Boss Defeated! You won the game!");
            location.reload();
        }
    }
}
