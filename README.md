# Isotope Stroboscope

A flash-driven 2D HTML5 Canvas arcade game where players operate a half-life stroboscope rig across cyclotron containment rings, freezing fast-spinning gears at safe boarding gaps while chaining combos before decaying particle trails block the route.

## Features
- Two playable levels: **Tutorial Chamber** and **Cyclotron Finale**
- Half-life stroboscope pulse to slow down spinning gears and orbiting trails
- Combo-driven countdown timer extensions
- Smart laser aim reticle (green = aligned gear, yellow = teeth, pink = trail blocked)
- Pause menu (`P` / `Esc`) and `localStorage` best score/rank persistence

## Controls
| Action | Mouse | Keyboard |
| :--- | :--- | :--- |
| **Orbit & Aim Rig** | Move Mouse | `A`/`D` or `Left`/`Right` + `W`/`S` |
| **Flash Shutter Disc** | Left-Click | `Space` / `Enter` |
| **Half-Life Strobe** | Right-Click | `Shift` / `E` |
| **Pause / Resume** | HUD `II` Button | `P` / `Esc` |
| **Restart / Mute** | HUD `R` / `SFX` | `R` / `M` |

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

## Running Locally
Open `index.html` directly in any modern browser—no build step or server required.
