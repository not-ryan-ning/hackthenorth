@component
export class FloorTileGenerator extends BaseScriptComponent {
    @input
    redTileMaterial: Material;
    
    @input
    greenTileMaterial: Material;
    
    @input
    tileSize: vec3 = new vec3(1, 0.1, 1);
    
    @input
    gridWidth: number = 10;
    
    @input
    gridHeight: number = 10;
    
    @input
    greenTilePercentage: number = 0.3;
    
    private tiles: SceneObject[] = [];
    private tileStates: boolean[][] = [];
    private tileObjects: SceneObject[][] = [];
    
    onAwake() {
        this.generateFloorGrid();
    }
    
    generateFloorGrid() {
        this.clearExistingTiles();
        this.tileStates = [];
        this.tileObjects = [];
        
        const startX = -(this.gridWidth * this.tileSize.x) / 2;
        const startZ = -(this.gridHeight * this.tileSize.z) / 2;
        
        for (let i = 0; i < this.gridWidth; i++) {
            this.tileStates[i] = [];
            this.tileObjects[i] = [];
            
            for (let j = 0; j < this.gridHeight; j++) {
                const isGreen = Math.random() < this.greenTilePercentage;
                this.tileStates[i][j] = isGreen;
                
                const tile = this.createTile(
                    new vec3(startX + i * this.tileSize.x, 0, startZ + j * this.tileSize.z),
                    isGreen
                );
                
                this.tiles.push(tile);
                this.tileObjects[i][j] = tile;
            }
        }
    }
    
    createTile(position: vec3, isGreen: boolean): SceneObject {
        const tileObject = global.scene.createSceneObject("FloorTile");
        
        const meshVisual = tileObject.createComponent("Component.RenderMeshVisual") as RenderMeshVisual;
        meshVisual.setRenderMesh(this.createCubeMesh());
        meshVisual.setMainMaterial(isGreen ? this.greenTileMaterial : this.redTileMaterial);
        
        const transform = tileObject.getTransform();
        transform.setWorldPosition(position);
        transform.setLocalScale(this.tileSize);
        
        const collider = tileObject.createComponent("Physics.ColliderComponent") as ColliderComponent;
        collider.shape = Shape.createBoxShape();
        collider.fitVisual = true;
        
        tileObject.layer = LayerSet.fromNumber(1);
        
        return tileObject;
    }
    
    createCubeMesh(): RenderMesh {
        const meshBuilder = new MeshBuilder([
            {name: "position", components: 3},
            {name: "normal", components: 3},
            {name: "texture0", components: 2}
        ]);
        
        meshBuilder.appendVerticesInterleaved([
            -0.5, -0.5, -0.5,  0, -1, 0,  0, 0,
             0.5, -0.5, -0.5,  0, -1, 0,  1, 0,
             0.5, -0.5,  0.5,  0, -1, 0,  1, 1,
            -0.5, -0.5,  0.5,  0, -1, 0,  0, 1,
            
            -0.5,  0.5, -0.5,  0, 1, 0,  0, 0,
             0.5,  0.5, -0.5,  0, 1, 0,  1, 0,
             0.5,  0.5,  0.5,  0, 1, 0,  1, 1,
            -0.5,  0.5,  0.5,  0, 1, 0,  0, 1,
        ]);
        
        meshBuilder.appendIndices([
            0, 1, 2,  0, 2, 3,
            4, 6, 5,  4, 7, 6,
            0, 4, 5,  0, 5, 1,
            2, 6, 7,  2, 7, 3,
            0, 3, 7,  0, 7, 4,
            1, 5, 6,  1, 6, 2
        ]);
        
        return meshBuilder.getMesh();
    }
    
    clearExistingTiles() {
        for (const tile of this.tiles) {
            if (tile && tile.isValid()) {
                tile.destroy();
            }
        }
        this.tiles = [];
    }
    
    getTileAt(worldPosition: vec3): {isGreen: boolean, tileObject: SceneObject} | null {
        const startX = -(this.gridWidth * this.tileSize.x) / 2;
        const startZ = -(this.gridHeight * this.tileSize.z) / 2;
        
        const gridX = Math.floor((worldPosition.x - startX) / this.tileSize.x);
        const gridZ = Math.floor((worldPosition.z - startZ) / this.tileSize.z);
        
        if (gridX >= 0 && gridX < this.gridWidth && gridZ >= 0 && gridZ < this.gridHeight) {
            return {
                isGreen: this.tileStates[gridX][gridZ],
                tileObject: this.tileObjects[gridX][gridZ]
            };
        }
        
        return null;
    }
    
    regenerateGrid() {
        this.generateFloorGrid();
    }
}