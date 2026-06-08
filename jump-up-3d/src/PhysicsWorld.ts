import * as CANNON from 'cannon-es';

export class PhysicsWorld {
    public world: CANNON.World;

    constructor() {
        this.world = new CANNON.World();
        this.world.gravity.set(0, -15, 0); // Slightly stronger gravity for better feel
        
        // Ground material
        const groundMaterial = new CANNON.Material('ground');
        const playerMaterial = new CANNON.Material('player');
        
        const contactMaterial = new CANNON.ContactMaterial(
            groundMaterial,
            playerMaterial,
            {
                friction: 0.3,
                restitution: 0.1,
                contactEquationStiffness: 1e8,
                contactEquationRelaxation: 3
            }
        );
        this.world.addContactMaterial(contactMaterial);
    }

    update(deltaTime: number) {
        this.world.step(1/60, deltaTime, 3);
    }
}
