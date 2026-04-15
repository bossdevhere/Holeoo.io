export default class CollisionSystem {
    constructor(scene) {
        this.scene = scene;
    }

    setupPlayerFoodCollisions(player, foodGroup) {
        this.scene.physics.add.overlap(player, foodGroup, (playerObj, food) => {
            // Rule: Hole must be bigger than food to eat it
            // food.radius is type.radius, playerObj.radius is current hole radius
            if (playerObj.radius > food.radius) {
                this.consumeFood(playerObj, food);
            }
        });
    }

    setupBotFoodCollisions(botGroup, foodGroup) {
        this.scene.physics.add.overlap(botGroup, foodGroup, (botObj, food) => {
            if (botObj.radius > food.radius) {
                this.consumeFood(botObj, food);
            }
        });
    }

    setupBotPlayerCollisions(player, botGroup) {
        this.scene.physics.add.overlap(player, botGroup, (p, b) => {
            // Predator logic: bigger radius can eat smaller radius
            if (p.radius > b.radius) {
                this.consumeEntity(p, b);
            } else if (b.radius > p.radius) {
                this.consumeEntity(b, p);
            }
        });

        // Bot-Bot collisions
        this.scene.physics.add.overlap(botGroup, botGroup, (b1, b2) => {
            if (b1 === b2) return;
            if (b1.radius > b2.radius) {
                this.consumeEntity(b1, b2);
            } else if (b2.radius > b1.radius) {
                this.consumeEntity(b2, b1);
            }
        });
    }

    setupBombCollisions(player, botGroup, bombGroup) {
        this.scene.physics.add.overlap(player, bombGroup, (playerObj, bomb) => {
            this.handleBombExplosion(playerObj, bomb, true);
        });

        this.scene.physics.add.overlap(botGroup, bombGroup, (botObj, bomb) => {
            this.handleBombExplosion(botObj, bomb, false);
        });
    }

    consumeFood(consumer, food) {
        consumer.addScore(food.points);
        
        if (consumer === this.scene.player) {
            const setScore = this.scene.registry.get('setScore');
            if (setScore) setScore(consumer.score);
            this.createCollectionEffect(food.x, food.y, food.fillColor);
        }
        
        this.scene.spawnSystem.respawnFood(food);
    }

    consumeEntity(consumer, victim) {
        const bonus = victim.score / 2 + 10;
        consumer.addScore(bonus);
        
        if (consumer === this.scene.player) {
            const currentKills = this.scene.registry.get('killCount') || 0;
            const setKillCount = this.scene.registry.get('setKillCount');
            const setScore = this.scene.registry.get('setScore');
            
            this.scene.registry.set('killCount', currentKills + 1);
            if (setKillCount) setKillCount(currentKills + 1);
            if (setScore) setScore(consumer.score);
            
            this.createCollectionEffect(victim.x, victim.y, 0xffffff);
        }

        if (victim === this.scene.player) {
            const setGameState = this.scene.registry.get('setGameState');
            this.scene.registry.set('deathReason', 'EATEN');
            if (setGameState) setGameState('END');
        }

        victim.destroy();
    }

    handleBombExplosion(entity, bomb, isPlayer) {
        const explosion = this.scene.add.circle(bomb.x, bomb.y, bomb.size, 0xffaa00);
        this.scene.tweens.add({
            targets: explosion,
            scale: 2.5,
            alpha: 0,
            duration: 600,
            onComplete: () => explosion.destroy()
        });

        this.createExplosionParticles(bomb.x, bomb.y);

        if (isPlayer) {
            const setGameState = this.scene.registry.get('setGameState');
            this.scene.registry.set('deathReason', 'BOMBED');
            if (setGameState) setGameState('END');
        } else {
            entity.destroy();
        }

        this.scene.spawnSystem.respawnBomb(bomb);
    }

    createCollectionEffect(x, y, color) {
        const circle = this.scene.add.circle(x, y, 5, color);
        this.scene.tweens.add({
            targets: circle,
            scale: 5,
            alpha: 0,
            y: y - 50,
            duration: 400,
            onComplete: () => circle.destroy()
        });
    }

    createExplosionParticles(x, y) {
        for(let i = 0; i < 15; i++) {
            const part = this.scene.add.circle(x, y, 4, 0xff5500);
            const angle = Math.random() * Math.PI * 2;
            const dist = 50 + Math.random() * 100;
            this.scene.tweens.add({
                targets: part,
                x: x + Math.cos(angle) * dist,
                y: y + Math.sin(angle) * dist,
                alpha: 0,
                scale: 0.1,
                duration: 500 + Math.random() * 500,
                onComplete: () => part.destroy()
            });
        }
    }
}
