@component
export class ScoreManager extends BaseScriptComponent {
    @input
    highScoreText: Text;
    
    @input
    comboText: Text;
    
    @input
    comboMultiplierText: Text;
    
    @input
    comboTimeout: number = 3;
    
    private highScore: number = 0;
    private currentCombo: number = 0;
    private comboMultiplier: number = 1;
    private lastSuccessTime: number = 0;
    private comboTimer: DelayedCallbackEvent;
    private persistentStorageKey: string = "FloorJumpHighScore";
    
    onAwake() {
        this.loadHighScore();
        this.updateUI();
    }
    
    loadHighScore() {
        if (global.persistentStorageSystem) {
            const store = global.persistentStorageSystem.store;
            if (store.has(this.persistentStorageKey)) {
                this.highScore = store.getFloat(this.persistentStorageKey);
            }
        }
    }
    
    saveHighScore(score: number) {
        if (score > this.highScore) {
            this.highScore = score;
            
            if (global.persistentStorageSystem) {
                const store = global.persistentStorageSystem.store;
                store.putFloat(this.persistentStorageKey, this.highScore);
            }
            
            this.playHighScoreAnimation();
        }
    }
    
    onSuccessfulJump() {
        const currentTime = getTime();
        
        if (currentTime - this.lastSuccessTime < this.comboTimeout) {
            this.currentCombo++;
            this.updateComboMultiplier();
        } else {
            this.currentCombo = 1;
            this.comboMultiplier = 1;
        }
        
        this.lastSuccessTime = currentTime;
        this.startComboTimer();
        this.updateUI();
    }
    
    onFailedJump() {
        this.resetCombo();
    }
    
    resetCombo() {
        this.currentCombo = 0;
        this.comboMultiplier = 1;
        
        if (this.comboTimer) {
            this.comboTimer.reset(0);
        }
        
        this.updateUI();
    }
    
    updateComboMultiplier() {
        if (this.currentCombo >= 10) {
            this.comboMultiplier = 3;
        } else if (this.currentCombo >= 5) {
            this.comboMultiplier = 2;
        } else if (this.currentCombo >= 3) {
            this.comboMultiplier = 1.5;
        } else {
            this.comboMultiplier = 1;
        }
    }
    
    startComboTimer() {
        if (this.comboTimer) {
            this.comboTimer.reset(this.comboTimeout);
        } else {
            this.comboTimer = this.createEvent("DelayedCallbackEvent");
            this.comboTimer.bind(() => {
                this.resetCombo();
            });
            this.comboTimer.reset(this.comboTimeout);
        }
    }
    
    getScoreWithMultiplier(baseScore: number): number {
        return Math.floor(baseScore * this.comboMultiplier);
    }
    
    playHighScoreAnimation() {
        if (this.highScoreText) {
            const transform = this.highScoreText.getTransform();
            const originalScale = transform.getLocalScale();
            
            // Simple scale animation
            let t = 0;
            const duration = 0.6;
            const updateEvent = this.createEvent("UpdateEvent");
            
            updateEvent.bind((event) => {
                t += event.getDeltaTime();
                const progress = Math.min(t / duration, 1);
                
                if (progress < 0.5) {
                    // Scale up
                    const scale = 1 + (0.5 * (progress * 2));
                    transform.setLocalScale(originalScale.uniformScale(scale));
                } else {
                    // Scale back down
                    const scale = 1.5 - (0.5 * ((progress - 0.5) * 2));
                    transform.setLocalScale(originalScale.uniformScale(scale));
                }
                
                if (progress >= 1) {
                    transform.setLocalScale(originalScale);
                    updateEvent.enabled = false;
                }
            });
        }
    }
    
    updateUI() {
        if (this.highScoreText) {
            this.highScoreText.text = `High Score: ${this.highScore}`;
        }
        
        if (this.comboText) {
            if (this.currentCombo > 1) {
                this.comboText.text = `Combo x${this.currentCombo}`;
                this.comboText.enabled = true;
            } else {
                this.comboText.enabled = false;
            }
        }
        
        if (this.comboMultiplierText) {
            if (this.comboMultiplier > 1) {
                this.comboMultiplierText.text = `${this.comboMultiplier}x Points`;
                this.comboMultiplierText.enabled = true;
            } else {
                this.comboMultiplierText.enabled = false;
            }
        }
    }
    
    getCurrentCombo(): number {
        return this.currentCombo;
    }
    
    getComboMultiplier(): number {
        return this.comboMultiplier;
    }
    
    getHighScore(): number {
        return this.highScore;
    }
}