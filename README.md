# G0849 — Shadow Disguise

A two-level, browser-based stealth game built with HTML, CSS, vanilla JavaScript, and the Canvas 2D API. No build step, backend, or downloaded game assets are required.

## Run

Open `index.html` in current Chrome or Edge. For best results, keep the browser tab active while playing.

## Controls

- **WASD** or **arrow keys** — move
- **Escape** — pause / resume
- **R** — restart the current level
- Use the on-screen buttons to pause, restart, or toggle sound.

## Objective

Reach the exit in both levels. The player is hidden only when the complete collision rectangle is covered by the union of shadow zones and it does not intersect an active light. Light intersections and shadow coverage use geometric tests; sprite appearance is only visual feedback. Guards use range, field-of-view, line-of-sight blockers, and a detection meter.

Level 1 introduces fixed lights and patrol routes without a timer. Level 2 uses moving spotlights, shifting shadows, moving obstacles, three guards, and a 75-second limit.

## Project layout

- `index.html`, `style.css` — interface and responsive layout
- `js/` — gameplay systems, loaded as classic scripts for local-file compatibility
- `assets/` — reserved for optional art and sound assets; the game currently draws its visuals and sound effects at runtime
