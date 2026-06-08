import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export class Projectile {
    public mesh: THREE.Mesh;
    public body: CANNON.Body;
    private scene: THREE.Scene;
    private world: CANNON.World;
    private alive = true;
    private lifeTime = 2; // 2 seconds life

    constructor(scene: THREE.Scene, world: CANNON.World, position: THREE.Vector3, direction: THREE.Vector3) {
        this.scene = scene;
        this.world = world;

        const geometry = new THREE.SphereGeometry(0.2, 8, 8);
        const material = new THREE.MeshBasicMaterial({ color: 0xffff00 });
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.position.copy(position);
        this.scene.add(this.mesh);

        this.body = new CANNON.Body({
            mass: 0.1,
            position: new CANNON.Vec3(position.x, position.y, position.z),
            shape: new CANNON.Sphere(0.2),
            velocity: new CANNON.Vec3(direction.x * 50, direction.y * 50, direction.z * 50)
        });
        this.world.addBody(this.body);
    }

    update(deltaTime: number) {
        if (!this.alive) return;
        
        this.lifeTime -= deltaTime;
        if (this.lifeTime <= 0) {
            this.destroy();
            return;
        }

        this.mesh.position.copy(this.body.position as any);
    }

    destroy() {
        if (!this.alive) return;
        this.alive = false;
        this.scene.remove(this.mesh);
        this.world.removeBody(this.body);
    }

    isAlive() { return this.alive; }
}
