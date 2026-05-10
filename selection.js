// ═══════════════════════════════════════════════════════════════════════════
//  selection.js — Node Selection & Badge Management
//  Handles clicking on building nodes to set start / end points,
//  updates the sidebar badges, positions the map markers, and
//  enables / disables the "Find Paths" button.
//  Depends on: state.js, utils.js, rendering.js (clearPaths)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Called when a building node is clicked.  Decides whether to set the
 * clicked node as start, end, or to toggle an existing selection off.
 * Blocked during edge-creation mode and after a map drag.
 * @param {string} id — The ID of the clicked building node.
 */
function onNodeClick(id) {
  if (EDGE_MODE) return;   // Don't interfere with edge creation
  if (hasDragged) return;  // Ignore clicks that followed a pan drag

  if (!startId)            { setStart(id); return; }
  if (id === startId)      { setStart(null); return; }
  if (!endId)              { setEnd(id); return; }
  if (id === endId)        { setEnd(null); return; }

  // Both slots full — replace start with the new selection
  setStart(id);
}

/**
 * Sets (or clears) the start-point selection.
 * Updates the node's visual class, positions the start marker,
 * refreshes the badge, and clears any existing path display.
 * @param {string|null} id — Building ID, or null to clear.
 */
function setStart(id) {
  // Remove highlight from the previous start node
  if (startId) getNodeEl(startId)?.classList.remove('sel-start');
  startId = id;

  if (id) {
    const el = getNodeEl(id);
    el?.classList.add('sel-start');
    startMarker.style.left    = el.style.left;
    startMarker.style.top     = el.style.top;
    startMarker.style.display = 'block';
  } else {
    startMarker.style.display = 'none';
  }

  updateInput('start', id);
  updateButton();
  clearPaths();
}

/**
 * Sets (or clears) the end-point selection.
 * Works identically to setStart() but for the end marker / badge.
 * @param {string|null} id — Building ID, or null to clear.
 */
function setEnd(id) {
  if (endId) getNodeEl(endId)?.classList.remove('sel-end');
  endId = id;

  if (id) {
    const el = getNodeEl(id);
    el?.classList.add('sel-end');
    endMarker.style.left    = el.style.left;
    endMarker.style.top     = el.style.top;
    endMarker.style.display = 'block';
  } else {
    endMarker.style.display = 'none';
  }

  updateInput('end', id);
  updateButton();
  clearPaths();
}

/**
 * Updates the search input to display the currently-selected building name.
 * @param {string}      which — 'start' or 'end'.
 * @param {string|null} id    — Building ID, or null if cleared.
 */
function updateInput(which, id) {
  const input = document.getElementById(`${which}-input`);
  if (id) {
    input.value = getLabel(id);
  } else {
    input.value = '';
  }
}

/**
 * Enables the "Find Paths" button only when both start and end are set.
 */
function updateButton() {
  document.getElementById('find-btn').disabled = !(startId && endId);
}
