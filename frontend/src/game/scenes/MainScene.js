import Phaser from 'phaser';
import Player from '../objects/Player';
import SpawnSystem from '../systems/SpawnSystem';
import CollisionSystem from '../systems/CollisionSystem';

export default class MainScene extends Phaser.Scene {
    constructor() {
        super('MainScene');
    }

    create() {
        const { width, height } = this.scale;
        const arena = this.registry.get('selectedArena') || 'city';
        
        const arenaConfigs = {
            city: { bg: 0x222222, grid: 0x333333 },
            desert: { bg: 0xc2b280, grid: 0xd2c290 },
            neon: { bg: 0x2d1b4e, grid: 0x4d2b6e }
        };
        
        const config = arenaConfigs[arena] || arenaConfigs.city;
        
        this.worldWidth = 4000;
        this.worldHeight = 4000;
        this.physics.world.setBounds(0, 0, this.worldWidth, this.worldHeight);
        
        this.bg = this.add.rectangle(this.worldWidth/2, this.worldHeight/2, this.worldWidth, this.worldHeight, config.bg);
        this.grid = this.add.grid(this.worldWidth/2, this.worldHeight/2, this.worldWidth, this.worldHeight, 100, 100, 0x000000, 0, config.grid, 0.5);

        this.boundaryGraphics = this.add.graphics();

        this.spawnSystem = new SpawnSystem(this);
        this.spawnSystem.worldWidth = this.worldWidth;
        this.spawnSystem.worldHeight = this.worldHeight;
        this.collisionSystem = new CollisionSystem(this);

        this.player = new Player(this, this.worldWidth/2, this.worldHeight/2);
        this.player.setScore = this.registry.get('setScore');
        this.player.playerName = this.registry.get('playerName');
        this.player.score = 0;

        const foodGroup = this.spawnSystem.spawnInitialFood(300);
        const bots = this.spawnSystem.spawnBots(50);

        this.collisionSystem.setupPlayerFoodCollisions(this.player, foodGroup);
        this.collisionSystem.setupBotFoodCollisions(bots, foodGroup);
        this.collisionSystem.setupBotPlayerCollisions(this.player, bots);
        this.collisionSystem.setupBombCollisions(this.player, bots, this.spawnSystem.bombGroup);

        this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
        this.cameras.main.setBounds(0, 0, this.worldWidth, this.worldHeight);
        this.cameras.main.setZoom(0.7);

        this.bots = bots;
        
        this.time.addEvent({
            delay: 1000,
            callback: this.updateSessionLeaderboard,
            callbackScope: this,
            loop: true
        });

        // 20-second interval shrinking logic
        this.shrinkInterval = 20000;
        this.nextShrinkTime = this.time.now + this.shrinkInterval;
        
        this.time.addEvent({
            delay: 1000,
            callback: this.checkShrinkWarning,
            callbackScope: this,
            loop: true
        });

        this.updateBoundaryVisualWithOffset(0, 0, 4000, 4000);
    }

    checkShrinkWarning() {
        const remaining = this.nextShrinkTime - this.time.now;
        if (remaining <= 5000 && remaining > 0) {
            const seconds = Math.ceil(remaining / 1000);
            window.dispatchEvent(new CustomEvent('boundaryWarning', { detail: { seconds } }));
        } else if (remaining <= 0) {
            this.shrinkBoundary();
            this.nextShrinkTime = this.time.now + this.shrinkInterval;
            window.dispatchEvent(new CustomEvent('boundaryWarning', { detail: { seconds: 0 } }));
        }
    }

    shrinkBoundary() {
        this.shrinkLevel++;
        const factor = Math.max(0.1, 1 - (this.shrinkLevel * 0.15));
        const newSize = 4000 * factor;
        
        this.tweens.add({
            targets: this,
            worldWidth: newSize,
            worldHeight: newSize,
            duration: 2000,
            onUpdate: () => {
                const ox = (4000 - this.worldWidth) / 2;
                const oy = (4000 - this.worldHeight) / 2;
                this.physics.world.setBounds(ox, oy, this.worldWidth, this.worldHeight);
                this.updateBoundaryVisualWithOffset(ox, oy, this.worldWidth, this.worldHeight);
            }
        });
    }

    updateSessionLeaderboard() {
        const activeBots = this.bots.filter(b => b.active);
        
        // Win Condition: only 1 player left
        if (activeBots.length === 0 && this.player.active) {
            const setGameState = this.registry.get('setGameState');
            this.registry.set('deathReason', 'WINNER');
            setGameState('END');
            return;
        }

        const allPlayers = [
            { playerName: this.player.playerName, score: this.player.score },
            ...activeBots.map(b => ({ playerName: b.playerName, score: b.score }))
        ];
        
        allPlayers.sort((a, b) => b.score - a.score);
        const setLeaderboard = this.registry.get('setLeaderboard');
        if (setLeaderboard) setLeaderboard(allPlayers);
    }

    update() {
        const isPaused = this.registry.get('isPaused');
        if (isPaused) {
            if (this.physics.world.enabled) this.physics.world.pause();
            return;
        } else {
            if (!this.physics.world.enabled) this.physics.world.resume();
        }

        const ox = (4000 - this.worldWidth) / 2;
        const oy = (4000 - this.worldHeight) / 2;

        if (this.player && this.player.active) {
            this.checkEntityBounds(this.player, ox, oy);
            const pointer = this.input.activePointer;
            this.player.update(pointer);
        }

        for (let i = 0; i < this.bots.length; i++) {
            const bot = this.bots[i];
            if (bot.active) {
                this.checkEntityBounds(bot, ox, oy);
                bot.update();
            }
        }

        if (Phaser.Input.Keyboard.JustDown(this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC))) {
            const setIsPaused = this.registry.get('setIsPaused');
            setIsPaused(true);
        }
    }

    updateBoundaryVisualWithOffset(x, y, w, h) {
        this.boundaryGraphics.clear();
        this.boundaryGraphics.lineStyle(20, 0xff0000, 1);
        this.boundaryGraphics.strokeRect(x, y, w, h);
    }

    checkEntityBounds(entity, ox, oy) {
        if (entity.x < ox || entity.x > ox + this.worldWidth || 
            entity.y < oy || entity.y > oy + this.worldHeight) {
            
            if (entity === this.player) {
                const setGameState = this.registry.get('setGameState');
                this.registry.set('deathReason', 'BOUNDARY');
                setGameState('END');
            } else {
                entity.destroy();
            }
        }
    }
}
