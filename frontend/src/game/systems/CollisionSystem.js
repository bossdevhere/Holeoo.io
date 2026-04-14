export default class CollisionSystem {
    constructor(scene) {
        this.scene = scene;
    }

    setupPlayerFoodCollisions(player, foodGroup) {
        this.scene.physics.add.overlap(player, foodGroup, (playerObj, food) => {
            if (playerObj.level >= food.tier) {
                this.consumeFood(playerObj, food);
            }
        });
    }

    setupBotFoodCollisions(bots, foodGroup) {
        bots.forEach(bot => {
            this.scene.physics.add.overlap(bot, foodGroup, (botObj, food) => {
                if (botObj.level >= food.tier) {
                    this.consumeFood(botObj, food);
                }
            });
        });
    }

    setupBotPlayerCollisions(player, bots) {
        bots.forEach(bot => {
            this.scene.physics.add.overlap(player, bot, (p, b) => {
                // Predator logic: higher level can eat lower level
                if (p.level > b.level) {
                    this.consumeEntity(p, b);
                } else if (b.level > p.level) {
                    this.consumeEntity(b, p);
                }
            });
        });
    }

    setupBombCollisions(player, bots, bombGroup) {
        this.scene.physics.add.overlap(player, bombGroup, (playerObj, bomb) => {
            this.handleBombExplosion(playerObj, bomb, true);
        });

        bots.forEach(bot => {
            this.scene.physics.add.overlap(bot, bombGroup, (botObj, bomb) => {
                this.handleBombExplosion(botObj, bomb, false);
            });
        });
    }

    consumeFood(consumer, food) {
        consumer.addScore(food.points);
        
        if (consumer === this.scene.player) {
            const setScore = this.scene.registry.get('setScore');
            if (setScore) setScore(consumer.score);
        }
        
        this.scene.spawnSystem.respawnFood(food);
    }

    consumeEntity(consumer, victim) {
        const bonus = victim.score / 2 + 5;
        consumer.addScore(bonus);
        
        if (consumer === this.scene.player) {
            const currentKills = this.scene.registry.get('killCount') || 0;
            const setKillCount = this.scene.registry.get('setKillCount');
            const setScore = this.scene.registry.get('setScore');
            
            this.scene.registry.set('killCount', currentKills + 1);
            if (setKillCount) setKillCount(currentKills + 1);
            if (setScore) setScore(consumer.score);
        }
        victim.destroy();
    }

    handleBombExplosion(entity, bomb, isPlayer) {
        const explosion = this.scene.add.circle(bomb.x, bomb.y, bomb.size, 0xffaa00);
        this.scene.tweens.add({
            targets: explosion,
            scale: 2,
            alpha: 0,
            duration: 500,
            onComplete: () => explosion.destroy()
        });

        if (isPlayer) {
            const setGameState = this.scene.registry.get('setGameState');
            this.scene.registry.set('deathReason', 'BOMBED');
            setGameState('END');
        } else {
            entity.destroy();
        }

        this.scene.spawnSystem.respawnBomb(bomb);
    }
}
