import Phaser from 'phaser';

export default class Bot extends Phaser.GameObjects.Arc {
    constructor(scene, x, y, name) {
        super(scene, x, y, 20, 0, 360, false, 0x555555);
        
        scene.add.existing(this);
        scene.physics.add.existing(this);
        
        this.body.setCircle(20);
        this.speed = 150 + Math.random() * 50;
        this.playerName = name;
        this.score = 0;
        this.target = null;
        
        this.level = 1;
        this.nextLevelScore = 10;
        this.baseRadius = 20;

        this.nameLabel = scene.add.text(x, y - 40, this.playerName, {
            fontSize: '14px',
            color: '#ffffff',
            backgroundColor: 'rgba(0,0,0,0.3)',
            padding: { x: 5, y: 1 }
        }).setOrigin(0.5);
    }

    addScore(amount) {
        this.score += amount;
        this.checkLevelUp();
    }

    checkLevelUp() {
        while (this.score >= this.nextLevelScore) {
            this.level++;
            const newRadius = this.baseRadius + (this.level * 10);
            this.setRadius(newRadius);
            this.body.setCircle(newRadius);
            this.nextLevelScore *= 2;
            this.speed = Math.max(100, this.speed - 5);
        }
    }

    update() {
        if (!this.active) return;

        // Target logic
        if (!this.target || Phaser.Math.Distance.Between(this.x, this.y, this.target.x, this.target.y) < 30) {
            this.findNewTarget();
        }

        if (this.target) {
            const angle = Phaser.Math.Angle.Between(this.x, this.y, this.target.x, this.target.y);
            this.body.setVelocity(
                Math.cos(angle) * this.speed,
                Math.sin(angle) * this.speed
            );
        }

        this.nameLabel.setPosition(this.x, this.y - this.radius - 12);
        this.nameLabel.setText(`${this.playerName} [Lv.${this.level}]`);
    }

    findNewTarget() {
        // 1. Prioritize nearby lower-level holes (including player and other bots)
        const entities = [this.scene.player, ...this.scene.bots].filter(e => e && e.active && e !== this);
        
        const prey = entities.find(e => 
            this.level > e.level && 
            Phaser.Math.Distance.Between(this.x, this.y, e.x, e.y) < 600
        );

        if (prey) {
            this.target = { x: prey.x, y: prey.y };
            return;
        }

        // 2. Find food
        const foodItems = this.scene.spawnSystem.foodGroup.getChildren();
        const nearbyFood = foodItems.filter(f => 
            this.radius >= f.size / 2 && 
            Phaser.Math.Distance.Between(this.x, this.y, f.x, f.y) < 400
        );

        if (nearbyFood.length > 0) {
            const closest = nearbyFood.reduce((prev, curr) => {
                const d1 = Phaser.Math.Distance.Between(this.x, this.y, prev.x, prev.y);
                const d2 = Phaser.Math.Distance.Between(this.x, this.y, curr.x, curr.y);
                return d1 < d2 ? prev : curr;
            });
            this.target = { x: closest.x, y: closest.y };
            return;
        }

        // 3. Random within bounds
        const bounds = this.scene.physics.world.bounds;
        this.target = {
            x: Phaser.Math.Between(bounds.x + 100, bounds.x + bounds.width - 100),
            y: Phaser.Math.Between(bounds.y + 100, bounds.y + bounds.height - 100)
        };
    }

    destroy(fromScene) {
        if (this.nameLabel) this.nameLabel.destroy();
        super.destroy(fromScene);
    }
}
