// ═══════════════════════════════════════════════════════════════════════════
//  markers.js — Marker Dragging & Node Snapping
//  Allows the user to drag the start / end map markers and snap them
//  to the nearest building node on release.
//  Depends on: state.js, data.js, utils.js, selection.js
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Makes a marker element draggable.  On mouse-up the marker snaps to
 * the closest building node, updating the selection accordingly.
 *
 * @param {HTMLElement} markerEl — The marker DOM element (#start-marker or #end-marker).
 * @param {boolean}     isStart  — True for the start marker, false for end.
 */
function makeMarkerDraggable(markerEl, isStart) {
  markerEl.addEventListener('mousedown', (e) => {
    e.preventDefault();
    e.stopPropagation(); // Prevent map panning from interfering

    let moveX, moveY;

    // ── Track mouse movement ──────────────────────────────────────────
    function onMove(ev) {
      const rect = mapCon.getBoundingClientRect();
      const x = ((ev.clientX - rect.left) / rect.width)  * 100;
      const y = ((ev.clientY - rect.top)  / rect.height) * 100;

      markerEl.style.left = x + '%';
      markerEl.style.top  = y + '%';

      moveX = x;
      moveY = y;
    }

    // ── On release — snap to the closest building ─────────────────────
    function onUp() {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup',   onUp);

      if (moveX !== undefined && moveY !== undefined) {
        let closest = null;
        let minDist = Infinity;

        BUILDINGS.forEach(b => {
          // Convert percentages to pixel-space for a more accurate distance
          const dx = (b.x - moveX) * (IMG_W / 100);
          const dy = (b.y - moveY) * (IMG_H / 100);
          const dist = dx * dx + dy * dy; // Squared distance (no sqrt needed for comparison)
          if (dist < minDist) {
            minDist = dist;
            closest = b;
          }
        });

        if (closest) {
          if (isStart) {
            if (closest.id === endId)   { showToast('Already selected as end');   setStart(startId); }
            else                          setStart(closest.id);
          } else {
            if (closest.id === startId) { showToast('Already selected as start'); setEnd(endId); }
            else                          setEnd(closest.id);
          }
        }
      }
    }

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup',   onUp);
  });
}

// ── Initialise dragging for both markers ──────────────────────────────────
makeMarkerDraggable(startMarker, true);
makeMarkerDraggable(endMarker,   false);
