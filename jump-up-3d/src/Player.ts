import * as THREE from 'three';
import * as CANNON from 'cannon-es';

export enum CameraMode {
    FIRST_PERSON,
    THIRD_PERSON,
    FREE_LOOK
}

export class Player {
    public mesh: THREE.Mesh;
    public body: CANNON.Body;
    public cameraMode: CameraMode = CameraMode.THIRD_PERSON;
    
    private scene: THREE.Scene;
    private world: CANNON.World;
    private camera: THREE.PerspectiveCamera;
    
    private input = { forward: false, backward: false, left: false, right: false, jump: false, attack: false };
    private yaw = new THREE.Object3D();
    private pitch = new THREE.Object3D();
    
    private canJump = false;
    private jumpCount = 0;
    private maxJumps = 2;
    private moveSpeed = 7;
    private jumpForce = 10;

    // Fall timer
    public isDead = false;
    private fallTimer = 0;
    private readonly MAX_FALL_TIME = 10;

    // Health (Boss related)
    public hp = 5;

    // Free look properties
    private freeLookPos = new THREE.Vector3();
    private freeLookSpeed = 0.5;

    constructor(scene: THREE.Scene, world: CANNON.World, camera: THREE.PerspectiveCamera) {
        this.scene = scene;
        this.world = world;
        this.camera = camera;

        // Visual Mesh
        const geometry = new THREE.CapsuleGeometry(0.5, 1, 4, 8);
        const material = new THREE.MeshPhongMaterial({ color: 0x00ff00 });
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.castShadow = true;
        this.scene.add(this.mesh);

        // Physics Body
        const shape = new CANNON.Sphere(0.5);
        this.body = new CANNON.Body({
            mass: 1,
            position: new CANNON.Vec3(0, 5, 0),
            shape: shape,
            fixedRotation: true,
            linearDamping: 0.9, // Reduce sliding
        });
        this.world.addBody(this.body);

        // Camera setup
        this.scene.add(this.yaw);
        this.yaw.add(this.pitch);

        this.setupInput();
    }

    private setupInput() {
        document.addEventListener('keydown', (e) => {
            if (this.isDead) return;
            switch(e.code) {
                case 'KeyW': this.input.forward = true; break;
                case 'KeyS': this.input.backward = true; break;
                case 'KeyA': this.input.left = true; break;
                case 'KeyD': this.input.right = true; break;
                case 'Space': this.onJumpPress(); break;
                case 'KeyC': this.input.attack = true; break;
                case 'KeyV': this.toggleCameraMode(); break;
                case 'KeyB': this.toggleFreeLook(); break;
                case 'Escape': this.toggleMenu(); break;
            }
        });
        document.addEventListener('keyup', (e) => {
            switch(e.code) {
                case 'KeyW': this.input.forward = false; break;
                case 'KeyS': this.input.backward = false; break;
                case 'KeyA': this.input.left = false; break;
                case 'KeyD': this.input.right = false; break;
                case 'KeyC': this.input.attack = false; break;
            }
        });
        document.addEventListener('mousemove', (e) => {
            if (document.pointerLockElement) {
                const sensitivity = 0.002;
                this.yaw.rotation.y -= e.movementX * sensitivity;
                this.pitch.rotation.x -= e.movementY * sensitivity;
                this.pitch.rotation.x = Math.max(-Math.PI/2.1, Math.min(Math.PI/2.1, this.pitch.rotation.x));
            }
        });
    }

    private onJumpPress() {
        if (this.cameraMode === CameraMode.FREE_LOOK || this.isDead) return;
        
        if (this.canJump || this.jumpCount < this.maxJumps) {
            this.body.velocity.y = this.jumpForce;
            this.jumpCount++;
            this.canJump = false;
        }
    }

    private toggleMenu() {
        const menu = document.getElementById('menu');
        if (menu) {
            const isHidden = menu.style.display === 'none' || menu.style.display === '';
            menu.style.display = isHidden ? 'flex' : 'none';
            if (isHidden) {
                document.exitPointerLock();
            } else {
                document.body.requestPointerLock();
            }
        }
    }

    private checkJump() {
        const from = this.body.position;
        const to = new CANNON.Vec3(from.x, from.y - 0.6, from.z);
        const raycastResult = new CANNON.RaycastResult();
        
        this.world.raycastClosest(from, to, {}, raycastResult);
        
        if (raycastResult.hasHit) {
            this.canJump = true;
            this.jumpCount = 0;
            this.fallTimer = 0;
        } else {
            this.canJump = false;
        }
    }

    private toggleCameraMode() {
        if (this.cameraMode === CameraMode.FREE_LOOK) return;
        this.cameraMode = this.cameraMode === CameraMode.FIRST_PERSON ? CameraMode.THIRD_PERSON : CameraMode.FIRST_PERSON;
    }

    private toggleFreeLook() {
        if (this.cameraMode === CameraMode.FREE_LOOK) {
            this.cameraMode = CameraMode.THIRD_PERSON;
            this.body.type = CANNON.Body.DYNAMIC;
            this.body.velocity.set(0, 0, 0);
        } else {
            this.cameraMode = CameraMode.FREE_LOOK;
            this.body.type = CANNON.Body.STATIC;
        }
    }

    update(deltaTime: number) {
        if (this.isDead) return;

        if (this.cameraMode !== CameraMode.FREE_LOOK) {
            this.checkJump();
            this.updateMovement();
            this.updateCamera();
            
            // Fall timer logic: if falling fast and not hitting anything
            if (this.body.velocity.y < -5 && !this.canJump) {
                this.fallTimer += deltaTime;
                if (this.fallTimer > this.MAX_FALL_TIME) {
                    this.isDead = true;
                    this.onDeath();
                }
            } else {
                this.fallTimer = 0;
            }
        } else {
            this.updateFreeLook();
        }
        
        this.mesh.position.copy(this.body.position as any);
        this.mesh.quaternion.copy(this.yaw.quaternion);
        this.yaw.position.copy(this.body.position as any);
    }

    private onDeath() {
        alert("Endless Fall! Game Over.");
        location.reload();
    }

    private updateMovement() {
        const direction = new THREE.Vector3();
        if (this.input.forward) direction.z -= 1;
        if (this.input.backward) direction.z += 1;
        if (this.input.left) direction.x -= 1;
        if (this.input.right) direction.x += 1;

        direction.normalize();
        direction.applyQuaternion(this.yaw.quaternion);

        this.body.velocity.x = direction.x * this.moveSpeed;
        this.body.velocity.z = direction.z * this.moveSpeed;
    }

    private updateCamera() {
        if (this.cameraMode === CameraMode.FIRST_PERSON) {
            this.camera.position.copy(this.body.position as any);
            this.camera.position.y += 0.5;
            
            const quat = new THREE.Quaternion();
            quat.setFromEuler(new THREE.Euler(this.pitch.rotation.x, this.yaw.rotation.y, 0, 'YXZ'));
            this.camera.quaternion.copy(quat);
        } else {
            const dist = 5;
            const height = 2;
            
            const offset = new THREE.Vector3(0, height, dist);
            const rotationMatrix = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(this.pitch.rotation.x, this.yaw.rotation.y, 0, 'YXZ'));
            offset.applyMatrix4(rotationMatrix);
            
            this.camera.position.copy(this.body.position as any).add(offset);
            this.camera.lookAt(new THREE.Vector3().copy(this.body.position as any).add(new THREE.Vector3(0, 1, 0)));
        }
    }

    private updateFreeLook() {
        const move = new THREE.Vector3();
        if (this.input.forward) move.z -= 1;
        if (this.input.backward) move.z += 1;
        if (this.input.left) move.x -= 1;
        if (this.input.right) move.x += 1;

        move.normalize().applyQuaternion(this.camera.quaternion);
        this.camera.position.addScaledVector(move, this.freeLookSpeed);
        
        const quat = new THREE.Quaternion();
        quat.setFromEuler(new THREE.Euler(this.pitch.rotation.x, this.yaw.rotation.y, 0, 'YXZ'));
        this.camera.quaternion.copy(quat);
    }

    public takeDamage() {
        this.hp -= 1;
        if (this.hp <= 0) {
            this.isDead = true;
            alert("Game Over! Defeated by Boss.");
            location.reload();
        }
    }
}
