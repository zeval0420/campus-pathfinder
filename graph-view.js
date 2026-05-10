// ═══════════════════════════════════════════════════════════════════════════
//  graph-view.js — Graph View Toggle & Algorithm Visualiser
//  Handles switching between "Bare Map" (clean campus map) and
//  "Graph View" (graph overlay with nodes, edges, and algorithm animation).
//  Also manages the Algorithm Sidebar log and the generator-based
//  step-by-step Dijkstra visualisation.
//
//  IMAGE SWITCHING:
//    Bare Map  → displays  MAP_IMAGE_BARE  ("PSHS-IRC Campus Map(1).jpg")
//    Graph View → displays MAP_IMAGE_GRAPH ("image(2).png")
//
//  Depends on: state.js, utils.js, pathfinding.js, rendering.js
// ═══════════════════════════════════════════════════════════════════════════

// ── Default to bare mode on page load ─────────────────────────────────────
mapCon.classList.add('bare-mode');

// ── Toggle Handler ────────────────────────────────────────────────────────
// Clicking the topbar pill switches between the two visual modes and swaps
// the underlying map image asset.
graphToggle.addEventListener('click', () => {
  isGraphView = !isGraphView;

  if (isGraphView) {
    // ── Enter Graph View ──────────────────────────────────────────────
    mapImg.src = MAP_IMAGE_GRAPH;           // Switch to the graph overlay image
    document.body.classList.add('graph-view');
    mapCon.classList.remove('bare-mode');
    algoSidebar.classList.remove('hidden-panel');
    graphToggleText.textContent = 'Graph View';
    graphStatusDot.style.background = '#E63946';
  } else {
    // ── Return to Bare Map ────────────────────────────────────────────
    mapImg.src = MAP_IMAGE_BARE;            // Switch back to the clean campus map
    document.body.classList.remove('graph-view');
    mapCon.classList.add('bare-mode');
    algoSidebar.classList.add('hidden-panel');
    graphToggleText.textContent = 'Bare Map';
    graphStatusDot.style.background = '#27AE60';
    clearPaths();
  }
});

// ═══════════════════════════════════════════════════════════════════════════
//  Algorithm Sidebar Log
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Appends a styled log entry to the Algorithm Sidebar and auto-scrolls
 * to the bottom so the latest step is always visible.
 * @param {string} msg       — Log message text.
 * @param {string} typeClass — CSS class for colouring ('log-eval', 'log-settle', 'log-path').
 */
function addLog(msg, typeClass) {
  const el = document.createElement('div');
  el.className = `log-item ${typeClass}`;
  el.textContent = msg;
  algoLog.appendChild(el);
  algoLog.scrollTop = algoLog.scrollHeight;
}

// ═══════════════════════════════════════════════════════════════════════════
//  dijkstraGenerator — Generator-Based Dijkstra for Animation
//  Yields state objects at each step so the visualiser can pause,
//  highlight nodes, and log progress in real-time.
//
//  Yield types:
//    { type: 'eval',   node, dist }                — evaluating a node
//    { type: 'update', from, to, newDist }          — relaxing an edge
//    { type: 'settle', node }                       — node finalised
//
//  Return value:
//    { path: string[], weight: number } | null
// ═══════════════════════════════════════════════════════════════════════════
function* dijkstraGenerator(adj, source, target) {
  const distances = {};
  const previous = {};
  const pq = new PriorityQueue();

  for (let node in adj) {
    distances[node] = Infinity;
    previous[node] = null;
  }

  distances[source] = 0;
  pq.enqueue(source, 0);

  while (!pq.isEmpty()) {
    const { element: currentNode, priority: currentDist } = pq.dequeue();

    // ── Yield: evaluating this node ───────────────────────────────────
    yield { type: 'eval', node: currentNode, dist: currentDist };

    if (currentNode === target) {
      yield { type: 'settle', node: currentNode };
      break;
    }

    if (currentDist > distances[currentNode]) continue;
    if (!adj[currentNode]) continue;

    for (let neighbor of adj[currentNode]) {
      const nextNode = neighbor.node;
      const candidate = distances[currentNode] + neighbor.weight;

      if (candidate < distances[nextNode]) {
        distances[nextNode] = candidate;
        previous[nextNode] = currentNode;
        pq.enqueue(nextNode, candidate);

        // ── Yield: edge relaxed ────────────────────────────────────────
        yield { type: 'update', from: currentNode, to: nextNode, newDist: candidate };
      }
    }

    // ── Yield: node settled ──────────────────────────────────────────
    yield { type: 'settle', node: currentNode };
  }

  if (distances[target] === Infinity) return null;

  // Reconstruct the shortest path
  const path = [];
  let current = target;
  while (current !== null) {
    path.unshift(current);
    current = previous[current];
  }

  return { path, weight: distances[target] };
}

// ═══════════════════════════════════════════════════════════════════════════
//  runVisualDijkstra — Async Runner for the Generator Visualisation
//  Steps through the generator with a configurable delay, highlighting
//  nodes and logging each step to the Algorithm Sidebar.
//
//  @param {Object} adj   — Adjacency list.
//  @param {string} start — Start node ID.
//  @param {string} end   — End node ID.
// ═══════════════════════════════════════════════════════════════════════════
async function runVisualDijkstra(adj, start, end) {
  document.getElementById('find-btn').disabled = true;
  algoLog.innerHTML = '';
  clearPaths();

  const gen = dijkstraGenerator(adj, start, end);
  let result = null;

  while (true) {
    if (!isGraphView) break;  // Abort if user toggled off mid-animation

    const { value, done } = gen.next();
    if (done) {
      result = value;
      break;
    }

    // ── Visual feedback per step type ──────────────────────────────────
    if (value.type === 'eval') {
      const el = getNodeEl(value.node);
      if (el) {
        el.style.boxShadow = '0 0 0 4px #F1C40F, 0 0 20px #F1C40F';
        el.style.zIndex = '30';
      }
      addLog(`Evaluating: ${getLabel(value.node)} (Dist: ${Math.round(value.dist)})`, 'log-eval');

    } else if (value.type === 'settle') {
      const el = getNodeEl(value.node);
      if (el) {
        el.style.boxShadow = '0 0 0 4px #2ECC71, 0 0 20px #2ECC71';
        el.style.background = '#2ECC71';
      }
      addLog(`Settled: ${getLabel(value.node)}`, 'log-settle');
    }

    // Animation delay between steps (80 ms)
    await new Promise(r => setTimeout(r, 80));
  }

  // ── Clean up node highlight styles ──────────────────────────────────
  document.querySelectorAll('.node').forEach(el => {
    el.style.boxShadow = '';
    el.style.background = '';
    el.style.zIndex = '';
  });

  // ── Show result ─────────────────────────────────────────────────────
  if (result && result.path.length > 0) {
    addLog(`Path found! Distance: ${Math.round(result.weight)}m`, 'log-path');
    displayRouteResults([result]);
  } else {
    addLog('No route found.', 'log-eval');
    showToast('No route found.');
  }

  document.getElementById('find-btn').disabled = false;
}
