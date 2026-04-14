import Phaser from 'phaser';

export default class Food extends Phaser.GameObjects.Sprite {
    constructor(scene, x, y, type = 'car') {
        super(scene, x, y, 'assets', type);
        
        scene.add.existing(this);
        scene.physics.add.existing(this);
        
        this.type = type;
        this.points = this.calculatePoints(type);
        this.size = this.calculateSize(type);
        
        this.body.setCircle(this.size / 2);
    }

    calculatePoints(type) {
        const pointValues = {
            'tree': 10,
            'car': 20,
            'bench': 5,
            'house': 100
        };
        return pointValues[type] || 10;
    }

    calculateSize(type) {
        const sizes = {
            'tree': 20,
            'car': 30,
            'bench': 10,
            'house': 80
        };
        return sizes[type] || 20;
    }
}
