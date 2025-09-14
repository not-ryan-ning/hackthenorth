@component
export class PlayerJumpDetector extends BaseScriptComponent {
    @input
    gameController: any;
    
    @input
    floorTileGenerator: any;
    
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
        if (!this.gameController || !this.gameController.api || !this.gameController.api.isGameRunning()) {
            return;
        }
        
        const currentPosition = this.cameraTransform.getWorldPosition();
        const currentY = currentPosition.y;
        const yVelocity = currentY - this.lastYPosition;
        
        if (!this.isJumping && yVelocity > this.jumpThreshold * event.getDeltaTime()) {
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
        
        if (this.floorTileGenerator && this.floorTileGenerator.api) {
            const tileInfo = this.floorTileGenerator.api.getTileAt(landingPosition);
            
            if (tileInfo && this.gameController && this.gameController.api) {
                this.gameController.api.onPlayerLandOnTile(tileInfo);
                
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
        // Haptic feedback is not available in current Lens Studio API
        // This would need to be implemented when the API becomes available
        print(success ? "Success landing!" : "Failed landing!");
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