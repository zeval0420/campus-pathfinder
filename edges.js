// ═══════════════════════════════════════════════════════════════════════════
//  edges.js — Edge Creation, Rendering & Export
//  Depends on: state.js, data.js, utils.js
// ═══════════════════════════════════════════════════════════════════════════

// Toggle Edge Mode with 'E' key
document.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 'e') {
    EDGE_MODE = !EDGE_MODE;
    edgeStart = null;
    clearNodeHighlights();
    console.log("EDGE MODE:", EDGE_MODE ? "ON" : "OFF");
  }
});

/**
 * Attaches click handlers to nodes for two-click edge creation.
 * First click selects start node; second click creates the edge.
 */
function enableEdgeCreation() {
  document.querySelectorAll('.node').forEach(el => {
    el.addEventListener('click', (e) => {
      if (!EDGE_MODE) return;
      e.stopImmediatePropagation();
      const id = el.dataset.id;

      if (!edgeStart) {
        edgeStart = id;
        clearNodeHighlights();
        el.style.outline = "3px solid yellow";
        console.log("Start node:", id);
        return;
      }

      const from = edgeStart;
      const to = id;
      clearNodeHighlights();

      if (from === to) { edgeStart = null; return; }
      if (edgeExists(from, to)) {
        console.log("Edge already exists");
        edgeStart = null;
        return;
      }

      const n1 = getNodeById(from);
      const n2 = getNodeById(to);
      let autoWeight = getDistance(n1, n2).toFixed(2);
      let input = prompt(`Auto weight: ${autoWeight}\nEnter new weight or press OK to keep:`, autoWeight);
      let finalWeight = parseFloat(input);
      let isManual = false;

      if (!input || isNaN(finalWeight)) {
        finalWeight = parseFloat(autoWeight);
      } else {
        isManual = true;
      }

      const newEdge = { from, to, weight: finalWeight, manual: isManual };
      EDGES.push(newEdge);
      console.log("NEW EDGE:", newEdge);
      edgeStart = null;
      renderEdges();
    });
  });
}

/**
 * Clears and re-draws all edge lines and weight labels on the map.
 * Manual-weight edges are shown in red; auto-weight in black.
 */
function renderEdges() {
  document.querySelectorAll('.edge-line, .edge-label').forEach(e => e.remove());

  EDGES.forEach(edge => {
    const a = getNodeById(edge.from);
    const b = getNodeById(edge.to);
    if (!a || !b) return;

    const aspect = IMG_W / IMG_H;
    const dx = b.x - a.x;
    const dy = (b.y - a.y) / aspect;
    const length_pct = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);

    // Edge line
    const line = document.createElement('div');
    line.className = 'edge-line';
    line.style.position = 'absolute';
    line.style.left = a.x + '%';
    line.style.top = `calc(${a.y}% - 1px)`;
    line.style.width = length_pct + '%';
    line.style.height = '2px';
    line.style.background = edge.manual ? 'red' : 'black';
    line.style.transformOrigin = '0 50%';
    line.style.transform = `rotate(${angle}deg)`;

    // Double-click to edit weight
    line.ondblclick = () => {
      const input = prompt("Edit weight:", edge.weight);
      const newWeight = parseFloat(input);
      if (!isNaN(newWeight)) {
        edge.weight = newWeight;
        edge.manual = true;
        console.log("UPDATED EDGE:", edge);
        renderEdges();
      }
    };
    mapCon.appendChild(line);

    // Weight label
    const label = document.createElement('div');
    label.className = 'edge-label';
    label.textContent = edge.weight;
    label.style.position = 'absolute';
    label.style.left = (a.x + b.x) / 2 + '%';
    label.style.top = (a.y + b.y) / 2 + '%';
    label.style.fontSize = '10px';
    label.style.background = 'white';
    label.style.padding = '2px';
    mapCon.appendChild(label);
  });
}

/** Exports a clean JSON of all edges to the console. */
function exportEdges() {
  console.log("COPY EDGES ↓↓↓");
  const clean = EDGES.map(e => ({ from: e.from, to: e.to, weight: e.weight }));
  console.log(JSON.stringify(clean, null, 2));
}
