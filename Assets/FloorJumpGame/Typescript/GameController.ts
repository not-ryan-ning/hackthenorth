@component
export class GameController extends BaseScriptComponent {
    @input
    floorTileGenerator: any;
    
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
        
        if (this.floorTileGenerator && this.floorTileGenerator.api) {
            this.floorTileGenerator.api.regenerateGrid();
        }
    }
    
    onUpdate(event: UpdateEvent) {
        if (!this.isGameActive) return;
        
        this.timeRemaining -= event.getDeltaTime();
        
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
        const transform = tile.getTransform();
        const originalScale = transform.getLocalScale();
        
        // Simple scale animation without external library
        let t = 0;
        const duration = 0.2;
        const updateEvent = this.createEvent("UpdateEvent");
        
        updateEvent.bind((event) => {
            t += event.getDeltaTime();
            const progress = Math.min(t / duration, 1);
            const scale = 1 + (0.2 * (1 - Math.pow(1 - progress, 3)));
            transform.setLocalScale(originalScale.uniformScale(scale));
            
            if (progress >= 1) {
                transform.setLocalScale(originalScale);
                updateEvent.enabled = false;
            }
        });
    }
    
    playFailEffect(tile: SceneObject) {
        const transform = tile.getTransform();
        const originalPosition = transform.getWorldPosition();
        const shakeAmount = 0.1;
        
        let t = 0;
        const duration = 0.15;
        const updateEvent = this.createEvent("UpdateEvent");
        
        updateEvent.bind((event) => {
            t += event.getDeltaTime();
            const progress = t / duration;
            
            if (progress < 0.33) {
                transform.setWorldPosition(originalPosition.add(new vec3(shakeAmount, 0, 0)));
            } else if (progress < 0.66) {
                transform.setWorldPosition(originalPosition.add(new vec3(-shakeAmount, 0, 0)));
            } else {
                transform.setWorldPosition(originalPosition);
                updateEvent.enabled = false;
            }
        });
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