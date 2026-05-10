// ═══════════════════════════════════════════════════════════════════════════
//  app.js — Application Initialisation & UI Logic
// ═══════════════════════════════════════════════════════════════════════════
//  6. USER INTERFACE LOGIC:
//     The application follows a strictly modular, event-driven architecture:
//     - State Management (state.js): Houses global variables (zoom, pan, active paths) 
//       and grabs DOM element references to prevent repeated queries.
//     - Initialization (app.js): Bootstraps the application. It dynamically builds 
//       HTML nodes from the graph data (nodes.js) and sets up the map pan/zoom event 
//       listeners (map.js).
//     - Interaction (selection.js & markers.js): Clicking the map calculates the nearest 
//       node and sets it as Start or End. Draggable marker pins provide intuitive visual 
//       feedback and dynamically update the selected nodes.
//     - Path Triggers: Once both Start and End are set, the "Find Paths" button becomes 
//       enabled. Clicking it invokes the core algorithms (pathfinding.js) and passes the 
//       results to the renderer (rendering.js) to display the routes and route cards.
//
//  This file MUST be loaded last, after all other modules.
//  Depends on: all other modules
// ═══════════════════════════════════════════════════════════════════════════

// ── Build the node DOM elements and center the map ────────────────────────
buildNodes();
centerMap();

// ── Map Image Load Handler ────────────────────────────────────────────────
// Fires every time the map image source changes (initial load AND when
// toggling between Bare Map ↔ Graph View).  Updates the image dimensions
// and re-centers the map to keep the layout consistent.
mapImg.addEventListener('load', () => {
  IMG_W = mapImg.naturalWidth;
  IMG_H = mapImg.naturalHeight;
  centerMap();
});

// ── Set the initial map image to the bare campus map ──────────────────────
// This triggers the 'load' event above, which will set IMG_W / IMG_H
// and call centerMap() automatically.
mapImg.src = MAP_IMAGE_BARE;

// ── Deferred Initialisation ───────────────────────────────────────────────
// Wait a tick so all DOM nodes are fully rendered before attaching
// the interactive editing and edge-creation handlers.
setTimeout(() => {
  enableNodeEditing();
  enableEdgeCreation();
}, 100);
