// ═══════════════════════════════════════════════════════════════════════════
//  state.js — Global State & Constants
//  Defines all shared state variables, constants, and DOM element references
//  used across the Campus Navigator application modules.
// ═══════════════════════════════════════════════════════════════════════════

// ── Image Asset Paths ─────────────────────────────────────────────────────
// MAP_IMAGE_BARE:  The clean campus map shown in normal "Bare Map" mode.
// MAP_IMAGE_GRAPH: The graph-overlay map shown in "Graph View" mode,
//                  displaying nodes, edges, and algorithm visualisations.
const MAP_IMAGE_BARE  = 'PSHS-IRC Campus Map(1).jpg';
const MAP_IMAGE_GRAPH = 'image(2).png';

// ── Selection State ───────────────────────────────────────────────────────
// Track which building nodes are currently selected as route endpoints.
let startId = null;   // ID of the selected start building (or null)
let endId   = null;   // ID of the selected end building   (or null)

// ── Zoom / Pan State ──────────────────────────────────────────────────────
let zoom = 1.0;                               // Current zoom level
const MIN_ZOOM  = 0.15;                       // Minimum allowed zoom
const MAX_ZOOM  = 2.5;                        // Maximum allowed zoom
const ZOOM_STEP = 0.2;                        // Zoom increment per scroll tick

// Pan (translate) state — updated by mouse-drag handlers in map.js
let isDragging       = false;
let startMouseX, startMouseY;                 // Mouse position at drag start
let initialTranslateX = 0, initialTranslateY = 0;  // Translate at drag start
let translateX = 0, translateY = 0;           // Current translate offsets
let hasDragged = false;                       // True if user moved the mouse ≥5 px

// ── Map Image Dimensions ──────────────────────────────────────────────────
// Set to the natural dimensions of the loaded map image in the load handler.
let IMG_W = 900;
let IMG_H = 1273;

// ── Route / Path State ────────────────────────────────────────────────────
let currentPaths     = [];   // Array of path results from pathfinding
let activeRouteIndex = 0;    // Index of the currently-highlighted route

// ── Route Colours ─────────────────────────────────────────────────────────
// Each route alternative gets a distinct colour.
const ROUTE_COLORS = [
  { hex: '#E63946', rgb: '230, 57, 70'  },   // Red   — shortest
  { hex: '#457B9D', rgb: '69, 123, 157' },    // Blue
  { hex: '#2A9D8F', rgb: '42, 157, 143' }     // Green
];

// ── Graph / Visualiser View State ─────────────────────────────────────────
let isGraphView = false;   // True when the developer graph overlay is active

// ── Developer Edit-Mode State ─────────────────────────────────────────────
let EDIT_MODE     = false;         // Toggled with Shift+E
let ADD_NODE_MODE = false;         // Toggled with 'N' key
let ADD_TYPE      = 'building';    // 'building' or 'intersection'

// ── Edge-Creation Mode State ──────────────────────────────────────────────
let EDGE_MODE  = false;    // Toggled with 'E' key
let edgeStart  = null;     // ID of the first node selected when creating an edge

// ── Toast Timer ───────────────────────────────────────────────────────────
let toastTimer;  // Holds the setTimeout ID for auto-hiding the toast

// ── DOM Element References ────────────────────────────────────────────────
// Cached once at load time so every module can use them without re-querying.
const mapImg    = document.getElementById('campus-map');
const mapCon    = document.getElementById('map-container');
const mapScroll = document.getElementById('map-scroll');

const startMarker = document.getElementById('start-marker');
const endMarker   = document.getElementById('end-marker');

const startInput    = document.getElementById('start-input');
const startDropdown = document.getElementById('start-dropdown');
const endInput      = document.getElementById('end-input');
const endDropdown   = document.getElementById('end-dropdown');

const graphToggle     = document.getElementById('graph-toggle');
const graphToggleText = document.getElementById('graph-toggle-text');
const graphStatusDot  = document.getElementById('graph-status-dot');
const algoSidebar     = document.getElementById('algo-sidebar');
const algoLog         = document.getElementById('algo-log');
