# 3D Jump Game (Jump Up 3D) - Implementation Plan

## 1. Objective
Build a procedural 3D platforming game with 5 distinct stages and a final boss encounter. The player must navigate upward, utilizing double jumps and avoiding endless falls, to reach the peak and defeat the boss using projectile combat.

## 2. Technical Stack
- **Directory**: `jump-up-3d/`
- **Framework/Bundler**: Vite
- **3D Rendering**: Three.js
- **Physics Engine**: Cannon.js (cannon-es)
- **Language**: TypeScript

## 3. Visual Style
- **Enhanced Visuals**: Move away from a dull look by integrating open-source textures (e.g., Kenny.nl or similar public domain assets for ground, skybox/environment) and vibrant colors for platforms to make the stages distinct.
- **Visual Cues**: Clear shadow indicators for the boss's meteor attacks.

## 4. Game Mechanics & Controls
- **Movement**: `W`, `A`, `S`, `D`
- **Jump**: `Space` (Supports Double Jump - max 2 jumps before landing).
- **Attack**: `C` (Fires a projectile towards the mouse's looking direction. Speed: fast, Damage: 100).
- **Camera Toggles**: `V` (1st/3rd Person), `B` (Free Look).
- **Menu**: `ESC` (Toggles pause menu to skip to stages 1-5 or Boss).

## 5. Stages & Progression
- **Stages 1-5**: Procedurally generated. Reaching a specific height/goal point transitions the player to the next stage.
- **Fail Condition**: If the player falls without hitting the ground for 10 seconds, the game ends (Game Over).

## 6. Boss Mechanics (Stage 6)
- **Arena**: A fixed flat arena at the top.
- **Boss Stats**: 2000 HP.
- **Boss Attack (Meteor)**: Drops meteors at random locations. Shadows indicate the impact zone before it hits.
- **Player Damage**: Player can take a maximum of 5 meteor hits before Game Over. Player damages the boss with the 'C' key projectile.

## 7. Architecture & Implementation Steps
1. **Player Update**: Modify `Player.ts` to support double jump (`jumpCount` variable) and the 10-second fall death timer.
2. **Combat System**: Create a `Projectile` system to handle the 'C' key firing, physics, and collision with the boss.
3. **Level Generator Update**: Modify `LevelGenerator.ts` to handle stage configurations (goal heights) and generate distinct colors/layouts per stage.
4. **Boss Entity**: Create `Boss.ts` with state machine (Idle, Attack, Dead), HP tracking, and the meteor attack logic (shadow rendering + hit detection).
5. **UI & State Management**: Update `main.ts` and `index.html` to handle `ESC` menu overlay, HP bars (Player/Boss), Stage skipping, and Game Over/Clear screens.
6. **Visual Polish**: Add basic free textures or robust materials/lighting to improve the aesthetic.

## 8. Verification & Testing
- Ensure double jump resets only on ground contact.
- Verify 10s fall timer kills the player.
- Test projectile collision deals exactly 100 damage to boss.
- Verify meteors kill player in 5 hits.
- Test ESC menu stage skipping functionality.
