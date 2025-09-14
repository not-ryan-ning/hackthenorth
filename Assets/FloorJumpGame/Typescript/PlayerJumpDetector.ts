@component
export class PlayerJumpDetector extends BaseScriptComponent {
    @input
    gameController: GameController;
    
    @input
    floorTileGenerator: FloorTileGenerator;
    
    @input
    jumpThreshold: number = 0.3;
    
    @input
    landingThreshold: number = 0.15;
    
    private isJumping: boolean = false;
    private lastYPosition: number = 0;
    private jumpStartPosition: vec3 = vec3.zero();
    private peakHeight: number = 0;
    private updateEvent: UpdateEvent;
    private cameraTransform: Transform;
    
    onAwake() {
        this.cameraTransform = this.getSceneObject().getTransform();
        this.lastYPosition = this.cameraTransform.getWorldPosition().y;
        
        this.updateEvent = this.createEvent("UpdateEvent");
        this.updateEvent.bind(this.onUpdate.bind(this));
    }
    
    onUpdate(event: UpdateEvent) {
        if (!this.gameController || !this.gameController.isGameRunning()) {
            return;
        }
        
        const currentPosition = this.cameraTransform.getWorldPosition();
        const currentY = currentPosition.y;
        const yVelocity = currentY - this.lastYPosition;
        
        if (!this.isJumping && yVelocity > this.jumpThreshold * event.deltaTime) {
            this.startJump(currentPosition);
        }
        
        if (this.isJumping) {
            if (currentY > this.peakHeight) {
                this.peakHeight = currentY;
            }
            
            if (yVelocity < 0 && currentY < this.jumpStartPosition.y + this.landingThreshold) {
                this.endJump(currentPosition);
            }
        }
        
        this.lastYPosition = currentY;
    }
    
    startJump(position: vec3) {
        this.isJumping = true;
        this.jumpStartPosition = position;
        this.peakHeight = position.y;
        print("Jump started at position: " + position.toString());
    }
    
    endJump(landingPosition: vec3) {
        this.isJumping = false;
        
        const jumpDistance = landingPosition.distance(this.jumpStartPosition);
        const jumpHeight = this.peakHeight - this.jumpStartPosition.y;
        
        print(`Jump ended - Distance: ${jumpDistance.toFixed(2)}, Height: ${jumpHeight.toFixed(2)}`);
        
        if (this.floorTileGenerator) {
            const tileInfo = this.floorTileGenerator.getTileAt(landingPosition);
            
            if (tileInfo && this.gameController) {
                this.gameController.onPlayerLandOnTile(tileInfo);
                
                if (tileInfo.isGreen) {
                    this.playLandingFeedback(true);
                } else {
                    this.playLandingFeedback(false);
                }
            }
        }
        
        this.peakHeight = 0;
    }
    
    playLandingFeedback(success: boolean) {
        if (global.deviceInfoSystem) {
            const hapticFeedback = global.deviceInfoSystem.hapticFeedback;
            if (hapticFeedback) {
                if (success) {
                    hapticFeedback.vibrate(HapticFeedbackType.Success);
                } else {
                    hapticFeedback.vibrate(HapticFeedbackType.Error);
                }
            }
        }
    }
    
    isPlayerJumping(): boolean {
        return this.isJumping;
    }
    
    getJumpHeight(): number {
        if (this.isJumping) {
            return this.peakHeight - this.jumpStartPosition.y;
        }
        return 0;
    }
}