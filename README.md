# Isotope Stroboscope

A flash-driven 2D HTML5 Canvas arcade game where players operate a half-life stroboscope rig across cyclotron containment rings, freezing fast-spinning gears at safe boarding gaps while chaining combos before decaying particle trails block the route.

## Features
- Two playable levels: **Tutorial Chamber** and **Cyclotron Finale**
- Half-life stroboscope pulse to slow down spinning gears and orbiting trails
- Combo-driven countdown timer extensions
- Keyboard (`A/D`, `W/S`, `Arrows`, `Space`, `Shift/E`, `P`, `R`, `M`) and Mouse controls
- High score and best rank persistence via `localStorage`

## Project Structure
```text
├── index.html          # Entry point
├── css/
│   └── style.css       # Responsive cyclotron stage styling
└── js/
    ├── constants.js    # Arena geometry, levels, angle helpers
    ├── audio.js        # Web Audio API SoundEngine
    ├── sprites.js      # Procedural disc & rig sprites
    ├── state.js        # State, level loader, localStorage persistence
    ├── physics.js      # Rig movement, collisions, smart aim raycast
    ├── renderer.js     # Canvas rendering, HUD, and overlay cards
    ├── input.js        # Mouse & keyboard handlers
    └── main.js         # Animation loop & bootstrap
```
