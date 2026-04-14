import Bot from '../objects/Bot';

export default class SpawnSystem {
    constructor(scene) {
        this.scene = scene;
        this.foodGroup = this.scene.physics.add.group();
        this.bombGroup = this.scene.physics.add.group();
        this.bots = [];
        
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

        this.worldWidth = 4000;
        this.worldHeight = 4000;
    }

    spawnInitialFood() {
        const numPatterns = 20;
        for (let i = 0; i < numPatterns; i++) {
            const x = Phaser.Math.Between(500, this.worldWidth - 500);
            const y = Phaser.Math.Between(500, this.worldHeight - 500);
            const rand = Math.random();
            if (rand < 0.4) this.spawnRingPattern(x, y);
            else if (rand < 0.7) this.spawnGridPattern(x, y);
            else this.spawnSpiralPattern(x, y);
        }
        this.spawnInitialBombs(15);
        return this.foodGroup;
    }

    spawnRingPattern(centerX, centerY) {
        this.createFoodAt(centerX, centerY, this.foodTypes[Phaser.Math.Between(0, 2)]);
        const ringRadius = 150;
        const count = 6;
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            const x = centerX + Math.cos(angle) * ringRadius;
            const y = centerY + Math.sin(angle) * ringRadius;
            this.createFoodAt(x, y, this.foodTypes[0]);
        }
    }

    spawnGridPattern(centerX, centerY) {
        const spacing = 160;
        for(let i = -1; i <= 1; i++) {
            for(let j = -1; j <= 1; j++) {
                const typeIdx = (i === 0 && j === 0) ? 2 : 0;
                this.createFoodAt(centerX + i * spacing, centerY + j * spacing, this.foodTypes[typeIdx]);
            }
        }
    }

    spawnSpiralPattern(centerX, centerY) {
        for (let i = 0; i < 6; i++) {
            const angle = i * 1.0;
            const dist = 80 + (i * 60);
            const x = centerX + Math.cos(angle) * dist;
            const y = centerY + Math.sin(angle) * dist;
            this.createFoodAt(x, y, this.foodTypes[Math.floor(i/3)]);
        }
    }

    createFoodAt(x, y, type) {
        const ox = (4000 - this.scene.worldWidth) / 2;
        const oy = (4000 - this.scene.worldHeight) / 2;
        if (x < ox || x > ox + this.scene.worldWidth || y < oy || y > oy + this.scene.worldHeight) return;

        const food = this.scene.add.circle(x, y, type.radius, type.color);
        this.scene.physics.add.existing(food);
        food.setStrokeStyle(3, 0xffffff, 0.4);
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
        const ox = (4000 - this.scene.worldWidth) / 2;
        const oy = (4000 - this.scene.worldHeight) / 2;
        const x = Phaser.Math.Between(ox + 200, ox + this.scene.worldWidth - 200);
        const y = Phaser.Math.Between(oy + 200, oy + this.scene.worldHeight - 200);
        
        const bomb = this.scene.add.circle(x, y, 20, 0xff0000);
        this.scene.physics.add.existing(bomb);
        const xText = this.scene.add.text(x, y, '💣', { fontSize: '20px' }).setOrigin(0.5);
        bomb.size = 40;
        bomb.isBomb = true;
        bomb.overlay = xText;
        this.bombGroup.add(bomb);
        return bomb;
    }

    spawnBots(count) {
        for (let i = 0; i < count; i++) {
            const x = Phaser.Math.Between(1000, 3000);
            const y = Phaser.Math.Between(1000, 3000);
            const bot = new Bot(this.scene, x, y, `Bot ${i + 1}`);
            this.bots.push(bot);
        }
        return this.bots;
    }

    respawnFood(food) {
        const typeIdx = food.typeIdx;
        const type = this.foodTypes[typeIdx];
        food.destroy();
        
        this.scene.time.delayedCall(type.respawn, () => {
            if (!this.scene || !this.scene.scene.isActive()) return;
            const ox = (4000 - this.scene.worldWidth) / 2;
            const oy = (4000 - this.scene.worldHeight) / 2;
            const rx = Phaser.Math.Between(ox + 100, ox + this.scene.worldWidth - 100);
            const ry = Phaser.Math.Between(oy + 100, oy + this.scene.worldHeight - 100);
            this.createFoodAt(rx, ry, type);
        });
    }

    respawnBomb(bomb) {
        if (bomb.overlay) bomb.overlay.destroy();
        bomb.destroy();
        this.scene.time.delayedCall(8000, () => {
            if (this.scene && this.scene.scene.isActive()) this.spawnBomb();
        });
    }
}
