import Bot from '../objects/Bot';

export default class SpawnSystem {
    constructor(scene) {
        this.scene = scene;
        this.foodGroup = this.scene.physics.add.group();
        this.bombGroup = this.scene.physics.add.group();
        this.botGroup = this.scene.physics.add.group();
        this.baseWorldSize = 8000;
        
        this.foodTypes = [
            { radius: 15, points: 1, color: 0x4CAF50, name: 'T1', respawn: 5000, tier: 1 },
            { radius: 25, points: 1.5, color: 0x8BC34A, name: 'T2', respawn: 5000, tier: 2 },
            { radius: 35, points: 3, color: 0xCDDC39, name: 'T3', respawn: 7000, tier: 3 },
            { radius: 50, points: 6, color: 0xFFEB3B, name: 'T4', respawn: 7000, tier: 4 },
            { radius: 70, points: 12, color: 0xFFC107, name: 'T5', respawn: 10000, tier: 5 },
            { radius: 100, points: 32, color: 0xFF9800, name: 'T6', respawn: 10000, tier: 6 },
            { radius: 140, points: 64, color: 0xFF5722, name: 'T7', respawn: 15000, tier: 7 },
            { radius: 200, points: 126, color: 0xF44336, name: 'T8', respawn: 15000, tier: 8 }
        ];

        this.worldWidth = 8000;
        this.worldHeight = 8000;
    }

    spawnInitialFood() {
        // Tier-based distribution
        const tierCounts = [1200, 600, 300, 150, 80, 40, 20, 10];
        tierCounts.forEach((count, index) => {
            const type = this.foodTypes[index];
            for (let i = 0; i < count; i++) {
                this.spawnRandomFood(type);
            }
        });

        this.spawnInitialBombs(50);
        return this.foodGroup;
    }

    spawnRandomFood(type) {
        let attempts = 0;
        while(attempts < 5) {
            const x = Phaser.Math.Between(200, this.baseWorldSize - 200);
            const y = Phaser.Math.Between(200, this.baseWorldSize - 200);
            
            // Check for overlap with existing food
            const overlap = this.foodGroup.getChildren().some(food => 
                Phaser.Math.Distance.Between(x, y, food.x, food.y) < (food.radius + type.radius + 10)
            );

            if (!overlap) {
                this.createFoodAt(x, y, type);
                break;
            }
            attempts++;
        }
    }

    createFoodAt(x, y, type) {
        const ox = (this.baseWorldSize - this.scene.worldWidth) / 2;
        const oy = (this.baseWorldSize - this.scene.worldHeight) / 2;
        if (x < ox || x > ox + this.scene.worldWidth || y < oy || y > oy + this.scene.worldHeight) return;

        const food = this.scene.add.circle(x, y, type.radius, type.color);
        this.scene.physics.add.existing(food);
        food.body.setCircle(type.radius);
        food.setStrokeStyle(3, 0xffffff, 0.4);
        food.radius = type.radius; // Store radius for size check
        food.size = type.radius * 2;
        food.points = type.points;
        food.tier = type.tier;
        food.typeIdx = this.foodTypes.indexOf(type);
        this.foodGroup.add(food);
        return food;
    }

    spawnInitialBombs(count) {
        for (let i = 0; i < count; i++) this.spawnBomb();
    }

    spawnBomb() {
        const ox = (this.baseWorldSize - this.scene.worldWidth) / 2;
        const oy = (this.baseWorldSize - this.scene.worldHeight) / 2;
        const x = Phaser.Math.Between(ox + 500, ox + this.scene.worldWidth - 500);
        const y = Phaser.Math.Between(oy + 500, oy + this.scene.worldHeight - 500);
        
        const bomb = this.scene.add.circle(x, y, 40, 0xff0000);
        this.scene.physics.add.existing(bomb);
        bomb.body.setCircle(40);
        const xText = this.scene.add.text(x, y, '💣', { fontSize: '40px' }).setOrigin(0.5);
        bomb.size = 80;
        bomb.isBomb = true;
        bomb.overlay = xText;
        this.bombGroup.add(bomb);
        return bomb;
    }

    spawnBots(count) {
        const minDistance = 1200;
        const spawnedPositions = [{ x: this.scene.player.x, y: this.scene.player.y }];

        for (let i = 0; i < count; i++) {
            let x, y, tooClose;
            let attempts = 0;
            do {
                tooClose = false;
                x = Phaser.Math.Between(1000, this.baseWorldSize - 1000);
                y = Phaser.Math.Between(1000, this.baseWorldSize - 1000);
                
                for (const pos of spawnedPositions) {
                    if (Phaser.Math.Distance.Between(x, y, pos.x, pos.y) < minDistance) {
                        tooClose = true;
                        break;
                    }
                }
                attempts++;
            } while (tooClose && attempts < 20);

            const bot = new Bot(this.scene, x, y, `Bot ${i + 1}`);
            this.botGroup.add(bot);
            spawnedPositions.push({ x, y });
        }
    }

    respawnFood(food) {
        const typeIdx = food.typeIdx;
        const type = this.foodTypes[typeIdx];
        food.destroy();
        
        this.scene.time.delayedCall(type.respawn, () => {
            if (!this.scene || !this.scene.scene.isActive()) return;
            this.spawnRandomFood(type);
        });
    }

    respawnBomb(bomb) {
        if (bomb.overlay) bomb.overlay.destroy();
        bomb.destroy();
        this.scene.time.delayedCall(12000, () => {
            if (this.scene && this.scene.scene.isActive()) this.spawnBomb();
        });
    }

    // Clean up helper
    spawnRingPattern(centerX, centerY) { /* Not used anymore for random spread */ }
    spawnGridPattern(centerX, centerY) { /* Not used anymore for random spread */ }
    spawnSpiralPattern(centerX, centerY) { /* Not used anymore for random spread */ }
}
