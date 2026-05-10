// ═══════════════════════════════════════════════════════════════════════════
//  nodes.js — Node DOM Building
//  Creates the visual DOM elements for intersection and building nodes
//  inside the map container.
//  Depends on: state.js, data.js, utils.js, selection.js (onNodeClick)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Builds all node elements (intersections + buildings) and appends them
 * to the map container.  Building nodes are clickable and display a
 * tooltip with their label on hover.
 */
function buildNodes() {
  // ── Intersection nodes (small grey dots, not clickable by user) ──────
  INTERSECTIONS.forEach(n => {
    const el       = document.createElement('div');
    el.className   = 'node node-intersection';
    el.style.cssText = posStyle(n.x, n.y);
    el.dataset.id  = n.id;
    mapCon.appendChild(el);
  });

  // ── Building nodes (larger coloured dots, clickable to select) ───────
  BUILDINGS.forEach(n => {
    const el       = document.createElement('div');
    el.className   = 'node node-building';
    el.style.cssText = posStyle(n.x, n.y);
    el.dataset.id  = n.id;
    el.title       = n.label;

    // Tooltip that appears on hover showing the building name
    const tip       = document.createElement('div');
    tip.className   = 'node-tooltip';
    tip.textContent = n.label;
    el.appendChild(tip);

    // Click handler delegates to the selection module
    el.addEventListener('click', () => onNodeClick(n.id));
    mapCon.appendChild(el);
  });
}
