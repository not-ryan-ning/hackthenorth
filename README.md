# Floor Jump Game for Snapchat Spectacles

An AR floor jumping game where players score points by jumping between colored floor tiles.

## Game Features

- **Dynamic Floor Generation**: Randomly generates a grid of red and green floor tiles
- **Jump Detection**: Detects when the player jumps and lands on tiles
- **Scoring System**: 
  - +10 points for landing on green tiles
  - -5 points for landing on red tiles
  - Combo multipliers for consecutive successful jumps
- **Persistent High Score**: Saves and displays the highest score achieved
- **Timed Gameplay**: 60-second game sessions with countdown timer
- **Visual Feedback**: Tile animations and haptic feedback on landing

## Scripts

1. **FloorTileGenerator.ts**: Generates the randomized floor grid with red/green tiles
2. **GameController.ts**: Manages game state, scoring, and UI updates
3. **PlayerJumpDetector.ts**: Detects player jumps and landing positions
4. **ScoreManager.ts**: Handles score tracking, combos, and high scores

## Setup Instructions

1. Open Lens Studio
2. File > Open Project
3. Navigate to `Floor Jump Game/FloorJumpGame.esproj`
4. The scene hierarchy will need to be configured:
   - Add Camera object with PlayerJumpDetector script
   - Add UI Canvas as child of Camera with score/timer text elements
   - Add GameManager object with GameController and ScoreManager scripts
   - Add FloorGenerator object with FloorTileGenerator script
5. Create materials for red and green tiles in the Materials folder
6. Link the script references in the Inspector panel

## Configuration

Adjust these parameters in the Inspector:
- `gridWidth/gridHeight`: Size of the floor grid
- `greenTilePercentage`: Ratio of green to red tiles (0.3 = 30% green)
- `gameDuration`: Length of each game session in seconds
- `jumpThreshold`: Sensitivity for jump detection
- `comboTimeout`: Time window for combo chains