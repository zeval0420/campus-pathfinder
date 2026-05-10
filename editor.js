// ═══════════════════════════════════════════════════════════════════════════
//  editor.js — Developer Edit Mode
//  Provides tools for repositioning nodes, renaming buildings, adding
//  new nodes, and exporting graph data. Activated with Shift+E.
//  Depends on: state.js, data.js, utils.js
// ═══════════════════════════════════════════════════════════════════════════

// ── Shift+E — Toggle Edit Mode ───────────────────────────────────────────
document.addEventListener('keydown', (e) => {
  if (e.shiftKey && e.key.toLowerCase() === 'e') {
    EDIT_MODE = !EDIT_MODE;
    showToast(EDIT_MODE ? "Editor Mode: UNLOCKED" : "Editor Mode: LOCKED");
  }
});

/** Exports BUILDINGS and INTERSECTIONS arrays to the console as JSON. */
function exportNodes() {
  console.log("COPY BUILDINGS ↓↓↓");
  console.log(JSON.stringify(BUILDINGS, null, 2));
  console.log("COPY INTERSECTIONS ↓↓↓");
  console.log(JSON.stringify(INTERSECTIONS, null, 2));
}

/**
 * Enables drag-to-reposition and double-click-to-rename on all nodes.
 * Only active when EDIT_MODE is true.
 */
function enableNodeEditing() {
  document.querySelectorAll('.node').forEach(el => {
    const id = el.dataset.id;
    let n = BUILDINGS.find(b => b.id === id);
    let type = "building";
    if (!n) {
      n = INTERSECTIONS.find(i => i.id === id);
      type = "intersection";
    }
    if (!n) return;

    // ── Drag to reposition ────────────────────────────────────────────
    el.onmousedown = (e) => {
      if (!EDIT_MODE) return;
      e.preventDefault();
      const rect = mapCon.getBoundingClientRect();

      function onMove(ev) {
        const x = ((ev.clientX - rect.left) / rect.width) * 100;
        const y = ((ev.clientY - rect.top) / rect.height) * 100;
        el.style.left = x + '%';
        el.style.top = y + '%';
        n.x = +x.toFixed(2);
        n.y = +y.toFixed(2);
      }

      function onUp() {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
        console.log(`UPDATED ${type.toUpperCase()}:`, n);
      }

      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
    };

    // ── Double-click to rename (buildings only) ───────────────────────
    if (type === "building") {
      el.ondblclick = () => {
        if (!EDIT_MODE) return;
        const newName = prompt('Rename building:', n.label);
        if (newName) {
          n.label = newName;
          el.title = newName;
          const tip = el.querySelector('.node-tooltip');
          if (tip) tip.textContent = newName;
          console.log('RENAMED BUILDING:', n);
        }
      };
    }

    // ── Debug tooltip showing coordinates ─────────────────────────────
    el.onmouseenter = () => {
      if (!EDIT_MODE) return;
      const tip = el.querySelector('.node-tooltip');
      if (tip) tip.textContent = `${n.label || n.id} (${n.x.toFixed(1)}, ${n.y.toFixed(1)})`;
    };

    el.onmouseleave = () => {
      const tip = el.querySelector('.node-tooltip');
      if (tip) tip.textContent = n.label || n.id;
    };
  });

  console.log("EDIT MODE ENABLED");
}

// ── Keyboard toggles for Add Node mode ────────────────────────────────────
document.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 'n') {
    ADD_NODE_MODE = !ADD_NODE_MODE;
    console.log("ADD NODE MODE:", ADD_NODE_MODE ? "ON" : "OFF");
  }
  if (e.key.toLowerCase() === 'b') {
    ADD_TYPE = "building";
    console.log("MODE: BUILDING");
  }
  if (e.key.toLowerCase() === 'i') {
    ADD_TYPE = "intersection";
    console.log("MODE: INTERSECTION");
  }
});

// ── ID Generators ─────────────────────────────────────────────────────────
function generateBuildingId(name) {
  return name.toLowerCase().replace(/\s+/g, '_') + '_' + Math.floor(Math.random() * 10000);
}

function generateIntersectionId() {
  return "i" + (INTERSECTIONS.length + 1);
}

// ── Click to add a new node ───────────────────────────────────────────────
mapCon.addEventListener('click', (e) => {
  if (!EDIT_MODE || !ADD_NODE_MODE) return;
  if (e.target.classList.contains('node')) return;

  const rect = mapCon.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * 100;
  const y = ((e.clientY - rect.top) / rect.height) * 100;

  let newNode, el, tip;

  if (ADD_TYPE === "building") {
    const name = prompt('Enter building name:');
    if (!name) return;
    const id = generateBuildingId(name);
    newNode = { id, label: name, x: +x.toFixed(2), y: +y.toFixed(2) };
    BUILDINGS.push(newNode);
    el = document.createElement('div');
    el.className = 'node node-building';
    tip = document.createElement('div');
    tip.className = 'node-tooltip';
    tip.textContent = name;
  }

  if (ADD_TYPE === "intersection") {
    const id = generateIntersectionId();
    newNode = { id, x: +x.toFixed(2), y: +y.toFixed(2) };
    INTERSECTIONS.push(newNode);
    el = document.createElement('div');
    el.className = 'node node-intersection';
    tip = document.createElement('div');
    tip.className = 'node-tooltip';
    tip.textContent = id;
  }

  el.dataset.id = newNode.id;
  el.style.left = x + '%';
  el.style.top = y + '%';
  el.appendChild(tip);
  mapCon.appendChild(el);

  console.log(`NEW ${ADD_TYPE.toUpperCase()}:`, newNode);
  enableNodeEditing();
});
