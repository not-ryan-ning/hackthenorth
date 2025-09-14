// Floor Jump Game - Main Setup Script
// This script sets up the scene hierarchy and components for the Floor Jump Game

// Create the main scene structure
function setupScene() {
    // Get or create main camera
    var camera = scene.getCameraObject();
    if (!camera) {
        camera = scene.createSceneObject("Camera");
        camera.createComponent("Component.Camera");
    }
    
    // Create Game Manager
    var gameManager = scene.createSceneObject("GameManager");
    gameManager.setParent(scene.getRootObject());
    
    // Create Floor Generator
    var floorGenerator = scene.createSceneObject("FloorGenerator");
    floorGenerator.setParent(scene.getRootObject());
    
    // Create UI Canvas
    var uiCanvas = scene.createSceneObject("UICanvas");
    uiCanvas.setParent(camera);
    var screenTransform = uiCanvas.createComponent("Component.ScreenTransform");
    
    // Create Score Text
    var scoreObject = scene.createSceneObject("ScoreText");
    scoreObject.setParent(uiCanvas);
    var scoreText = scoreObject.createComponent("Component.Text");
    scoreText.text = "Score: 0";
    var scoreScreenTransform = scoreObject.createComponent("Component.ScreenTransform");
    scoreScreenTransform.anchors = new Rect(0.1, 0.9, 0.4, 0.95);
    
    // Create Timer Text
    var timerObject = scene.createSceneObject("TimerText");
    timerObject.setParent(uiCanvas);
    var timerText = timerObject.createComponent("Component.Text");
    timerText.text = "Time: 1:00";
    var timerScreenTransform = timerObject.createComponent("Component.ScreenTransform");
    timerScreenTransform.anchors = new Rect(0.6, 0.9, 0.9, 0.95);
    
    // Create Game Over Text
    var gameOverObject = scene.createSceneObject("GameOverText");
    gameOverObject.setParent(uiCanvas);
    var gameOverText = gameOverObject.createComponent("Component.Text");
    gameOverText.text = "Game Over!";
    gameOverText.enabled = false;
    var gameOverScreenTransform = gameOverObject.createComponent("Component.ScreenTransform");
    gameOverScreenTransform.anchors = new Rect(0.3, 0.4, 0.7, 0.6);
    
    // Create High Score Text
    var highScoreObject = scene.createSceneObject("HighScoreText");
    highScoreObject.setParent(uiCanvas);
    var highScoreText = highScoreObject.createComponent("Component.Text");
    highScoreText.text = "High Score: 0";
    var highScoreScreenTransform = highScoreObject.createComponent("Component.ScreenTransform");
    highScoreScreenTransform.anchors = new Rect(0.35, 0.85, 0.65, 0.9);
    
    // Create Combo Text
    var comboObject = scene.createSceneObject("ComboText");
    comboObject.setParent(uiCanvas);
    var comboText = comboObject.createComponent("Component.Text");
    comboText.text = "Combo x2";
    comboText.enabled = false;
    var comboScreenTransform = comboObject.createComponent("Component.ScreenTransform");
    comboScreenTransform.anchors = new Rect(0.4, 0.7, 0.6, 0.75);
    
    // Create materials
    createMaterials();
    
    // Attach scripts
    attachScripts(gameManager, floorGenerator, camera, scoreObject, timerObject, gameOverObject, highScoreObject, comboObject);
    
    print("Floor Jump Game scene setup complete!");
}

function createMaterials() {
    // Create Red Tile Material
    var redMaterial = scene.createSceneObject("RedTileMaterial");
    var redMat = redMaterial.createComponent("Component.MaterialMeshVisual");
    // Set to red color (this would need to be configured in Lens Studio)
    
    // Create Green Tile Material
    var greenMaterial = scene.createSceneObject("GreenTileMaterial");
    var greenMat = greenMaterial.createComponent("Component.MaterialMeshVisual");
    // Set to green color (this would need to be configured in Lens Studio)
}

function attachScripts(gameManager, floorGenerator, camera, scoreObj, timerObj, gameOverObj, highScoreObj, comboObj) {
    // Note: These script paths assume the TypeScript files are compiled and available
    
    // Attach FloorTileGenerator to floor generator
    var floorScript = floorGenerator.createComponent("Component.ScriptComponent");
    floorScript.scriptAsset = script.project.findAsset("FloorTileGenerator");
    
    // Attach GameController to game manager
    var gameScript = gameManager.createComponent("Component.ScriptComponent");
    gameScript.scriptAsset = script.project.findAsset("GameController");
    
    // Attach PlayerJumpDetector to camera
    var jumpScript = camera.createComponent("Component.ScriptComponent");
    jumpScript.scriptAsset = script.project.findAsset("PlayerJumpDetector");
    
    // Attach ScoreManager to game manager
    var scoreScript = gameManager.createComponent("Component.ScriptComponent");
    scoreScript.scriptAsset = script.project.findAsset("ScoreManager");
    
    // Link components
    if (gameScript.api.floorTileGenerator) {
        gameScript.api.floorTileGenerator = floorScript;
    }
    if (gameScript.api.scoreText) {
        gameScript.api.scoreText = scoreObj.getComponent("Component.Text");
    }
    if (gameScript.api.timerText) {
        gameScript.api.timerText = timerObj.getComponent("Component.Text");
    }
    if (gameScript.api.gameOverText) {
        gameScript.api.gameOverText = gameOverObj.getComponent("Component.Text");
    }
    
    if (jumpScript.api.gameController) {
        jumpScript.api.gameController = gameScript;
    }
    if (jumpScript.api.floorTileGenerator) {
        jumpScript.api.floorTileGenerator = floorScript;
    }
    
    if (scoreScript.api.highScoreText) {
        scoreScript.api.highScoreText = highScoreObj.getComponent("Component.Text");
    }
    if (scoreScript.api.comboText) {
        scoreScript.api.comboText = comboObj.getComponent("Component.Text");
    }
}

// Run setup when the lens loads
setupScene();