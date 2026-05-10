// ═══════════════════════════════════════════════════════════════════════════
//  utils.js — Shared Utility Functions
//  Small helper functions used by multiple modules across the application.
//  Depends on: state.js, data.js
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Shows a temporary toast notification at the bottom of the screen.
 * Auto-hides after 2.2 seconds; resets the timer if called again quickly.
 * @param {string} msg — The text to display in the toast.
 */
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

/**
 * Finds a node object (building or intersection) by its ID.
 * Searches BUILDINGS first, then INTERSECTIONS.
 * @param {string} id — The node ID to look up.
 * @returns {object|undefined} The matching node object, or undefined.
 */
function getNodeById(id) {
  return (
    BUILDINGS.find(b => b.id === id) ||
    INTERSECTIONS.find(i => i.id === id)
  );
}

/**
 * Finds the DOM element for a node inside the map container.
 * @param {string} id — The node ID (stored in data-id attribute).
 * @returns {HTMLElement|null} The matching DOM element.
 */
function getNodeEl(id) {
  return mapCon.querySelector(`[data-id="${id}"]`);
}

/**
 * Returns the human-readable label for a building node.
 * Falls back to '—' if the ID doesn't match any building.
 * @param {string} id — The building node ID.
 * @returns {string} The building label.
 */
function getLabel(id) {
  return BUILDINGS.find(b => b.id === id)?.label || '—';
}

/**
 * Calculates the Euclidean distance between two nodes
 * using their percentage-based (x, y) coordinates.
 * @param {object} a — First node with { x, y } properties.
 * @param {object} b — Second node with { x, y } properties.
 * @returns {number} The straight-line distance.
 */
function getDistance(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Checks whether an edge already exists between two node IDs.
 * Direction-agnostic: checks both (a→b) and (b→a).
 * @param {string} a — First node ID.
 * @param {string} b — Second node ID.
 * @returns {boolean} True if the edge exists.
 */
function edgeExists(a, b) {
  return EDGES.some(e =>
    (e.from === a && e.to === b) ||
    (e.from === b && e.to === a)
  );
}

/**
 * Generates a CSS style string for absolutely positioning an element
 * using percentage-based left/top values (matching the map coordinate system).
 * @param {number} x — Left position in percent.
 * @param {number} y — Top position in percent.
 * @returns {string} Inline CSS style string.
 */
function posStyle(x, y) {
  return `left:${x}%; top:${y}%;`;
}

/**
 * Removes any visual highlights (outlines) from all node elements.
 * Used when exiting edge-creation mode or resetting selections.
 */
function clearNodeHighlights() {
  document.querySelectorAll('.node').forEach(n => {
    n.style.outline = '';
  });
}
