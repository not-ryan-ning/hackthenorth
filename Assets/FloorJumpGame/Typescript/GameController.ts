@component
export class GameController extends BaseScriptComponent {
    @input
    floorTileGenerator: FloorTileGenerator;
    
    @input
    scoreText: Text;
    
    @input
    timerText: Text;
    
    @input
    gameOverText: Text;
    
    @input
    gameDuration: number = 60;
    
    @input
    pointsPerGreenTile: number = 10;
    
    @input
    penaltyPerRedTile: number = -5;
    
    private score: number = 0;
    private timeRemaining: number = 0;
    private isGameActive: boolean = false;
    private lastTile: SceneObject | null = null;
    private updateEvent: UpdateEvent;
    
    onAwake() {
        this.initializeGame();
        this.updateEvent = this.createEvent("UpdateEvent");
        this.updateEvent.bind(this.onUpdate.bind(this));
        this.updateEvent.enabled = false;
        
        const tapEvent = this.createEvent("TapEvent");
        tapEvent.bind(this.onTap.bind(this));
    }
    
    initializeGame() {
        this.score = 0;
        this.timeRemaining = this.gameDuration;
        this.isGameActive = false;
        this.lastTile = null;
        
        this.updateUI();
        
        if (this.gameOverText) {
            this.gameOverText.enabled = false;
        }
    }
    
    startGame() {
        this.initializeGame();
        this.isGameActive = true;
        this.updateEvent.enabled = true;
        
        if (this.floorTileGenerator) {
            this.floorTileGenerator.regenerateGrid();
        }
    }
    
    onUpdate(event: UpdateEvent) {
        if (!this.isGameActive) return;
        
        this.timeRemaining -= event.deltaTime;
        
        if (this.timeRemaining <= 0) {
            this.timeRemaining = 0;
            this.endGame();
        }
        
        this.updateUI();
    }
    
    onTap(event: TapEvent) {
        if (!this.isGameActive && this.timeRemaining <= 0) {
            this.startGame();
        }
    }
    
    onPlayerLandOnTile(tileInfo: {isGreen: boolean, tileObject: SceneObject}) {
        if (!this.isGameActive) return;
        
        if (this.lastTile !== tileInfo.tileObject) {
            this.lastTile = tileInfo.tileObject;
            
            if (tileInfo.isGreen) {
                this.score += this.pointsPerGreenTile;
                this.playSuccessEffect(tileInfo.tileObject);
            } else {
                this.score += this.penaltyPerRedTile;
                this.score = Math.max(0, this.score);
                this.playFailEffect(tileInfo.tileObject);
            }
            
            this.updateUI();
        }
    }
    
    playSuccessEffect(tile: SceneObject) {
        const originalScale = tile.getTransform().getLocalScale();
        const expandedScale = originalScale.uniformScale(1.2);
        
        const tween = new TWEEN.Tween(tile.getTransform().getLocalScale())
            .to(expandedScale, 0.2)
            .easing(TWEEN.Easing.Bounce.Out)
            .onComplete(() => {
                new TWEEN.Tween(tile.getTransform().getLocalScale())
                    .to(originalScale, 0.2)
                    .start();
            })
            .start();
    }
    
    playFailEffect(tile: SceneObject) {
        const originalPosition = tile.getTransform().getWorldPosition();
        const shakeAmount = 0.1;
        
        const shake1 = originalPosition.add(new vec3(shakeAmount, 0, 0));
        const shake2 = originalPosition.add(new vec3(-shakeAmount, 0, 0));
        
        new TWEEN.Tween(tile.getTransform())
            .to({worldPosition: shake1}, 0.05)
            .chain(
                new TWEEN.Tween(tile.getTransform())
                    .to({worldPosition: shake2}, 0.05)
                    .chain(
                        new TWEEN.Tween(tile.getTransform())
                            .to({worldPosition: originalPosition}, 0.05)
                    )
            )
            .start();
    }
    
    endGame() {
        this.isGameActive = false;
        this.updateEvent.enabled = false;
        
        if (this.gameOverText) {
            this.gameOverText.text = `Game Over!\nFinal Score: ${this.score}\nTap to play again`;
            this.gameOverText.enabled = true;
        }
    }
    
    updateUI() {
        if (this.scoreText) {
            this.scoreText.text = `Score: ${this.score}`;
        }
        
        if (this.timerText) {
            const minutes = Math.floor(this.timeRemaining / 60);
            const seconds = Math.floor(this.timeRemaining % 60);
            this.timerText.text = `Time: ${minutes}:${seconds.toString().padStart(2, '0')}`;
        }
    }
    
    getScore(): number {
        return this.score;
    }
    
    isGameRunning(): boolean {
        return this.isGameActive;
    }
}