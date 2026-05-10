// ═══════════════════════════════════════════════════════════════════════════
//  rendering.js — Map Path Rendering & Route UI
// ═══════════════════════════════════════════════════════════════════════════
//  5. RENDERING OF PATHS ON THE MAP:
//     Once Dijkstra's/Yen's algorithms return an array of node IDs representing the 
//     shortest paths, this module handles translating those data structures into visual 
//     lines on the screen.
//     - The x and y coordinates (in percentages) of consecutive nodes are extracted.
//     - Using basic trigonometry (Math.hypot, Math.atan2), the exact length and angle 
//       required to connect the two nodes is calculated.
//     - An HTML <div> element is dynamically generated, transformed (rotated and scaled), 
//       styled (color, thickness, glow) and placed onto the map layout container.
//     - Circular "joints" are added between line segments to round off sharp corners, 
//       and staggered setTimeout animations are used to make the primary route "grow" 
//       sequentially along the map.
//
//  Depends on: state.js, utils.js, pathfinding.js, graph-view.js
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Removes all rendered path lines from the map and resets the route UI.
 */
function clearPaths() {
  document.querySelectorAll('.path-line').forEach(el => el.remove());
  document.getElementById('route-results').style.display = 'none';
  document.getElementById('route-results').innerHTML = '';
  currentPaths = [];
  activeRouteIndex = 0;
}

/**
 * Draws a single line segment between two percentage-based coordinates.
 * Uses CSS transforms to position, rotate, and size a div element.
 *
 * @param {number}  x1     — Start X (percent).
 * @param {number}  y1     — Start Y (percent).
 * @param {number}  x2     — End X (percent).
 * @param {number}  y2     — End Y (percent).
 * @param {object}  color  — { hex, rgb } colour object.
 * @param {boolean} isMain — True for the active (highlighted) route.
 * @returns {HTMLElement} The created line element.
 */
function drawLine(x1, y1, x2, y2, color, isMain) {
  const aspect = IMG_W / IMG_H;
  const dx = x2 - x1;
  const dy = (y2 - y1) / aspect;

  const length_pct = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);

  const line = document.createElement('div');
  line.className = 'path-line';
  line.style.left = x1 + '%';

  const heightPx = isMain ? 8 : 4;
  line.style.top = `calc(${y1}% - ${heightPx / 2}px)`;
  line.style.width = length_pct + '%';
  line.style.height = heightPx + 'px';
  line.style.background = color.hex;
  line.style.transformOrigin = '0 50%';
  line.style.transform = `rotate(${angle}deg)`;
  line.style.zIndex = isMain ? '5' : '3';
  line.style.opacity = isMain ? '1' : '0.4';

  if (isMain) {
    line.style.boxShadow = `0 0 12px rgba(${color.rgb}, 0.6)`;
  }

  mapCon.appendChild(line);
  return line;
}

/**
 * Draws a circular joint to round off sharp corners between path segments.
 *
 * @param {number}  x      — Node X (percent).
 * @param {number}  y      — Node Y (percent).
 * @param {object}  color  — { hex, rgb } colour object.
 * @param {boolean} isMain — True for the active (highlighted) route.
 * @returns {HTMLElement} The created joint element.
 */
function drawJoint(x, y, color, isMain) {
  const joint = document.createElement('div');
  joint.className = 'path-line';
  const sizePx = isMain ? 8 : 4;

  joint.style.left = `calc(${x}% - ${sizePx / 2}px)`;
  joint.style.top = `calc(${y}% - ${sizePx / 2}px)`;
  joint.style.width = sizePx + 'px';
  joint.style.height = sizePx + 'px';
  joint.style.borderRadius = '50%';
  joint.style.background = color.hex;
  joint.style.zIndex = isMain ? '5' : '3';
  joint.style.opacity = isMain ? '1' : '0.4';

  if (isMain) {
    joint.style.boxShadow = `0 0 16px rgba(${color.rgb}, 0.6)`;
  }

  mapCon.appendChild(joint);
  return joint;
}


/**
 * Renders all segments of a single path with an optional grow animation.
 * @param {object}  pathData   — { path: string[], weight: number }.
 * @param {number}  routeIndex — Index in currentPaths (selects colour).
 * @param {boolean} isMain     — True for the active route (animated).
 */
function renderPath(pathData, routeIndex, isMain) {
  const color = ROUTE_COLORS[routeIndex % ROUTE_COLORS.length];
  const path = pathData.path;

  let delay = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const node1 = getNodeById(path[i]);
    const node2 = getNodeById(path[i + 1]);

    if (node1 && node2) {
      if (i > 0) {
        const joint = drawJoint(node1.x, node1.y, color, isMain);
        if (isMain) {
          joint.style.opacity = '0';
          setTimeout(() => { joint.style.opacity = '1'; }, delay);
        }
      }

      const line = drawLine(node1.x, node1.y, node2.x, node2.y, color, isMain);

      // Animate the active path: each segment grows after a staggered delay
      if (isMain) {
        const originalWidth = line.style.width;
        line.style.width = '0%';
        line.style.transition = 'width 0.25s linear';
        setTimeout(() => { line.style.width = originalWidth; }, delay);
        delay += 250;
      }
    }
  }
}

/**
 * Re-renders all paths.  Inactive routes are drawn first (underneath),
 * then the active route is drawn on top with animation.
 */
function renderAllPaths() {
  // Remove existing lines
  document.querySelectorAll('.path-line').forEach(el => el.remove());

  // Render non-active paths first so they sit underneath
  for (let i = currentPaths.length - 1; i >= 0; i--) {
    if (i !== activeRouteIndex) {
      renderPath(currentPaths[i], i, false);
    }
  }

  // Render the active path on top
  if (currentPaths.length > 0) {
    renderPath(currentPaths[activeRouteIndex], activeRouteIndex, true);
  }
}

/**
 * Switches the active route and re-renders.
 * @param {number} index — Index of the route to activate.
 */
function selectRoute(index) {
  activeRouteIndex = index;
  renderAllPaths();

  // Update card highlight in the sidebar
  document.querySelectorAll('.route-card').forEach((card, i) => {
    card.classList.toggle('active', i === index);
  });
}

/**
 * Builds the route-result cards in the sidebar and triggers path rendering.
 * @param {Array} paths — Array of { path, weight } objects.
 */
function displayRouteResults(paths) {
  currentPaths = paths;
  activeRouteIndex = 0;

  const container = document.getElementById('route-results');
  container.innerHTML = '';

  if (paths.length === 0) {
    container.style.display = 'none';
    showToast('No route found.');
    return;
  }

  // Section label
  const label = document.createElement('div');
  label.className = 'panel-section-label';
  label.textContent = 'Routes';
  container.appendChild(label);

  // One card per route
  paths.forEach((pathData, index) => {
    const color = ROUTE_COLORS[index % ROUTE_COLORS.length];

    const card = document.createElement('div');
    card.className = `route-card ${index === 0 ? 'active shortest-path' : ''}`;
    card.onclick = () => selectRoute(index);

    const swatch = document.createElement('div');
    swatch.className = 'route-swatch';
    swatch.style.background = color.hex;
    swatch.style.boxShadow = `0 0 6px rgba(${color.rgb}, 0.5)`;

    const info = document.createElement('div');
    info.className = 'route-info';

    const title = document.createElement('div');
    title.className = 'route-title';
    title.textContent = `Route ${index + 1}${index === 0 ? ' (Shortest)' : ''}`;

    const steps = Math.round(pathData.weight);
    const meters = Math.round(steps * 0.75);
    const timeMins = Math.ceil(steps / 100);

    const dist = document.createElement('div');
    dist.className = 'route-dist';
    dist.innerHTML = `<strong>${steps}</strong> steps &nbsp;•&nbsp; ~<strong>${meters}</strong> m &nbsp;•&nbsp; ~<strong>${timeMins}</strong> min`;

    info.appendChild(title);
    info.appendChild(dist);
    card.appendChild(swatch);
    card.appendChild(info);
    container.appendChild(card);
  });

  container.style.display = 'flex';
  renderAllPaths();
}

// ── "Find Paths" Button Handler ───────────────────────────────────────────
// Uses Yen's algorithm in bare-map mode, or visual Dijkstra in graph-view mode.
document.getElementById('find-btn').addEventListener('click', () => {
  if (!startId || !endId) return;

  clearPaths();

  const s = getLabel(startId), e = getLabel(endId);
  showToast(`Finding paths from "${s}" → "${e}"...`);

  const adj = buildAdjacencyList();

  if (isGraphView) {
    // Graph View: run the animated step-by-step Dijkstra
    runVisualDijkstra(adj, startId, endId);
  } else {
    // Bare Map: find up to 3 shortest paths
    const paths = yenKShortestPaths(adj, startId, endId, 3);
    if (paths.length > 0) {
      displayRouteResults(paths);
    } else {
      showToast('No route found between these locations.');
    }
  }
});
