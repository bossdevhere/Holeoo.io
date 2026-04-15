import Phaser from 'phaser';

export default class Bot extends Phaser.GameObjects.Arc {
    constructor(scene, x, y, name) {
        super(scene, x, y, 20, 0, 360, false, 0x555555);
        
        scene.add.existing(this);
        scene.physics.add.existing(this);
        
        this.body.setCircle(20);
        this.speed = 180 + Math.random() * 60;
        this.playerName = name;
        this.score = 0;
        this.target = null;
        
        this.level = 1;
        this.nextLevelScore = 10;
        this.baseRadius = 20;

        // Variety in start levels
        const initialLevel = Phaser.Math.Between(1, 2);
        for(let i = 1; i < initialLevel; i++) {
            this.addScore(this.nextLevelScore);
        }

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
            this.speed = Math.max(120, this.speed - 4);
        }
    }

    update() {
        if (!this.active || !this.body) return;

        const player = this.scene.player;
        const distToPlayer = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
        const detectionRange = 1000;

        // Boundary safety check - turn back if near edge
        const ox = (this.scene.baseWorldSize - this.scene.worldWidth) / 2;
        const oy = (this.scene.baseWorldSize - this.scene.worldHeight) / 2;
        const margin = 200;

        if (this.x < ox + margin || this.x > ox + this.scene.worldWidth - margin || 
            this.y < oy + margin || this.y > oy + this.scene.worldHeight - margin) {
            
            // Move toward center
            const angle = Phaser.Math.Angle.Between(this.x, this.y, this.scene.baseWorldSize/2, this.scene.baseWorldSize/2);
            this.body.setVelocity(
                Math.cos(angle) * this.speed,
                Math.sin(angle) * this.speed
            );
            this.target = null;
            this.updateLabels();
            return;
        }

        if (player.active && distToPlayer < detectionRange) {
            if (player.level > this.level) {
                // Flee
                const angle = Phaser.Math.Angle.Between(player.x, player.y, this.x, this.y);
                this.body.setVelocity(
                    Math.cos(angle) * this.speed,
                    Math.sin(angle) * this.speed
                );
                this.target = null;
            } else if (this.level > player.level && player.level >= 3) {
                // Hunt
                const angle = Phaser.Math.Angle.Between(this.x, this.y, player.x, player.y);
                this.body.setVelocity(
                    Math.cos(angle) * this.speed,
                    Math.sin(angle) * this.speed
                );
                this.target = null;
            } else {
                this.normalBehavior();
            }
        } else {
            this.normalBehavior();
        }

        this.updateLabels();
    }

    updateLabels() {
        if (this.nameLabel) {
            this.nameLabel.setPosition(this.x, this.y - this.radius - 12);
            this.nameLabel.setText(`${this.playerName} [Lv.${this.level}]`);
        }
    }

    normalBehavior() {
        if (!this.target || Phaser.Math.Distance.Between(this.x, this.y, this.target.x, this.target.y) < 50) {
            this.findNewTarget();
        }

        if (this.target) {
            const angle = Phaser.Math.Angle.Between(this.x, this.y, this.target.x, this.target.y);
            this.body.setVelocity(
                Math.cos(angle) * this.speed,
                Math.sin(angle) * this.speed
            );
        }
    }

    findNewTarget() {
        const ox = (this.scene.baseWorldSize - this.scene.worldWidth) / 2;
        const oy = (this.scene.baseWorldSize - this.scene.worldHeight) / 2;

        // 1. Food
        const foodItems = this.scene.spawnSystem.foodGroup.getChildren();
        const nearbyFood = foodItems.filter(f => 
            this.level >= f.tier && 
            Phaser.Math.Distance.Between(this.x, this.y, f.x, f.y) < 800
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

        // 2. Random within bounds
        this.target = {
            x: Phaser.Math.Between(ox + 300, ox + this.scene.worldWidth - 300),
            y: Phaser.Math.Between(oy + 300, oy + this.scene.worldHeight - 300)
        };
    }

    destroy(fromScene) {
        if (this.nameLabel) this.nameLabel.destroy();
        super.destroy(fromScene);
    }
}
