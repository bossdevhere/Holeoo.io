import Phaser from 'phaser';

export default class Player extends Phaser.GameObjects.Arc {
    constructor(scene, x, y) {
        const skinColor = scene.registry.get('selectedSkin') || '#000000';
        const hexColor = parseInt(skinColor.replace('#', '0x'));
        super(scene, x, y, 20, 0, 360, false, hexColor);
        
        scene.add.existing(this);
        scene.physics.add.existing(this);
        
        this.body.setCircle(20);
        this.speed = 200;
        this.playerName = scene.registry.get('playerName') || 'Player';
        this.score = 0;
        
        // Leveling system
        this.level = 1;
        this.nextLevelScore = 10;
        this.baseRadius = 20;

        // Add name label
        this.nameLabel = scene.add.text(x, y - 40, this.playerName, {
            fontSize: '16px',
            color: '#ffffff',
            backgroundColor: 'rgba(0,0,0,0.5)',
            padding: { x: 5, y: 2 }
        }).setOrigin(0.5);
    }

    addScore(amount) {
        this.score += amount;
        this.checkLevelUp();
    }

    checkLevelUp() {
        while (this.score >= this.nextLevelScore) {
            this.level++;
            // New radius = base + (level * 10)
            const newRadius = this.baseRadius + (this.level * 10);
            this.setRadius(newRadius);
            this.body.setCircle(newRadius);
            
            // Next level needs double the current threshold
            this.nextLevelScore *= 2;
            
            // Visual feedback
            this.scene.tweens.add({
                targets: this,
                scale: 1.4,
                duration: 200,
                yoyo: true
            });

            // Trigger UI Level Up effect
            this.showLevelUpUI();
            
            console.log(`Level Up! Level: ${this.level}, Next: ${this.nextLevelScore}`);
        }
    }

    showLevelUpUI() {
        const levelUpText = document.createElement('div');
        levelUpText.className = 'level-up-text';
        levelUpText.innerText = `LEVEL UP! [${this.level}]`;
        document.body.appendChild(levelUpText);
        setTimeout(() => levelUpText.remove(), 1500);
    }

    update(pointer) {
        const angle = Phaser.Math.Angle.Between(this.x, this.y, pointer.worldX, pointer.worldY);
        const distance = Phaser.Math.Distance.Between(this.x, this.y, pointer.worldX, pointer.worldY);
        
        if (distance > 10) {
            this.body.setVelocity(
                Math.cos(angle) * this.speed,
                Math.sin(angle) * this.speed
            );
        } else {
            this.body.setVelocity(0, 0);
        }

        this.nameLabel.setPosition(this.x, this.y - this.radius - 15);
        this.nameLabel.setText(`${this.playerName} [Lv.${this.level}]`);
    }

    destroy(fromScene) {
        if (this.nameLabel) this.nameLabel.destroy();
        super.destroy(fromScene);
    }
}
