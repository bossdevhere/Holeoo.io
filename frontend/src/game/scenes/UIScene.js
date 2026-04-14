import Phaser from 'phaser';

export default class UIScene extends Phaser.Scene {
    constructor() {
        super('UIScene');
    }

    create() {
        // UI elements will go here (score, timer, etc.)
        console.log('UIScene created');
    }
}
