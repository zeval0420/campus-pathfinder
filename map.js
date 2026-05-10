// ═══════════════════════════════════════════════════════════════════════════
//  map.js — Pan, Zoom & Transform
//  Handles free-floating mouse-driven pan and scroll-wheel zoom for the
//  campus map container.  Also provides centerMap() to fit the map to
//  the viewport on initial load or after an image swap.
//  Depends on: state.js
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Applies the current zoom + translate to the map container via CSS transform.
 * Clamps the translation so the map can never be panned completely out of view.
 */
function applyTransform() {
  // Calculate boundaries to keep map partially visible
  const maxTranslateX = window.innerWidth * 0.8;
  const maxTranslateY = window.innerHeight * 0.8;
  const minTranslateX = -IMG_W * zoom + window.innerWidth * 0.2;
  const minTranslateY = -IMG_H * zoom + window.innerHeight * 0.2;

  // Clamp translate values within boundaries
  translateX = Math.max(minTranslateX, Math.min(maxTranslateX, translateX));
  translateY = Math.max(minTranslateY, Math.min(maxTranslateY, translateY));

  // Apply CSS transform and explicit sizing to the map container
  mapCon.style.transform = `translate(${translateX}px, ${translateY}px) scale(${zoom})`;
  mapCon.style.width  = IMG_W + 'px';
  mapCon.style.height = IMG_H + 'px';
}

/**
 * Centers the map in the viewport focused on the Administration Building.
 * This serves as the default "Home" state on page load and recenter.
 */
function centerMap() {
  const adminNode = BUILDINGS.find(b => b.id === 'administrative_building_6534') || BUILDINGS[0];
  
  if (adminNode) {
    // "One zoom in" relative to the base fit-to-screen zoom
    const baseZoom = Math.min(window.innerWidth / IMG_W, window.innerHeight / IMG_H);
    zoom = Math.min(Math.max(MIN_ZOOM, baseZoom + ZOOM_STEP * 2), MAX_ZOOM);
    
    // Convert percentage coordinates to map pixels
    const targetX = (adminNode.x / 100) * IMG_W;
    const targetY = (adminNode.y / 100) * IMG_H;

    // Adjust translate so the building is exactly in the center of the viewport
    translateX = (window.innerWidth / 2) - (targetX * zoom);
    translateY = (window.innerHeight / 2) - (targetY * zoom);
  } else {
    // Fallback: Calculate zoom to fit the full image in the viewport
    zoom = Math.min(window.innerWidth / IMG_W, window.innerHeight / IMG_H) * 0.9;
    zoom = Math.min(Math.max(MIN_ZOOM, zoom), MAX_ZOOM);
    translateX = (window.innerWidth  - (IMG_W * zoom)) / 2;
    translateY = (window.innerHeight - (IMG_H * zoom)) / 2;
  }
  
  applyTransform();
}

// ── Mouse-Down: begin drag ────────────────────────────────────────────────
mapScroll.addEventListener('mousedown', (e) => {
  isDragging = true;
  hasDragged = false;
  mapScroll.style.cursor = 'grabbing';
  startMouseX = e.clientX;
  startMouseY = e.clientY;
  initialTranslateX = translateX;
  initialTranslateY = translateY;
});

// ── Mouse-Leave: cancel drag ──────────────────────────────────────────────
mapScroll.addEventListener('mouseleave', () => {
  isDragging = false;
  mapScroll.style.cursor = 'grab';
});

// ── Mouse-Up: end drag & click-to-place ─────────────────────────────────────
mapScroll.addEventListener('mouseup', (e) => {
  isDragging = false;
  mapScroll.style.cursor = 'grab';

  // If the user clicked the map without dragging, place a marker at the closest building
  if (!hasDragged && e.target === mapImg) {
    const rect = mapCon.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    let closest = null;
    let minDist = Infinity;

    BUILDINGS.forEach(b => {
      const dx = (b.x - x) * (IMG_W / 100);
      const dy = (b.y - y) * (IMG_H / 100);
      const dist = dx * dx + dy * dy;
      if (dist < minDist) {
        minDist = dist;
        closest = b;
      }
    });

    // Snap if within reasonable distance (~150px)
    if (closest && minDist < 22500) {
      if (typeof onNodeClick === 'function') {
        onNodeClick(closest.id);
      }
    }
  }
});

// ── Mouse-Move: pan the map ───────────────────────────────────────────────
mapScroll.addEventListener('mousemove', (e) => {
  if (!isDragging) return;
  e.preventDefault();

  const walkX = e.clientX - startMouseX;
  const walkY = e.clientY - startMouseY;

  // Only set hasDragged if movement is significant (avoids treating clicks as drags)
  if (Math.abs(walkX) > 5 || Math.abs(walkY) > 5) {
    hasDragged = true;
  }

  translateX = initialTranslateX + walkX;
  translateY = initialTranslateY + walkY;
  applyTransform();
});

// ── Scroll-Wheel: zoom in / out centred on the cursor ─────────────────────
mapScroll.addEventListener('wheel', (e) => {
  e.preventDefault();

  const zoomAmount = e.deltaY > 0 ? -0.1 : 0.1;
  const newZoom = Math.min(Math.max(MIN_ZOOM, zoom + zoomAmount), MAX_ZOOM);

  if (newZoom !== zoom) {
    const rect   = mapScroll.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Point on the unscaled map currently under the cursor
    const pointX = (mouseX - translateX) / zoom;
    const pointY = (mouseY - translateY) / zoom;

    zoom = newZoom;

    // Adjust translate so the same point stays under the cursor after zoom
    translateX = mouseX - (pointX * zoom);
    translateY = mouseY - (pointY * zoom);

    applyTransform();
  }
}, { passive: false });

// ── Zoom and Home Button Controls ───────────────────────────────────────────

document.getElementById('zoom-in-btn')?.addEventListener('click', () => {
  const newZoom = Math.min(MAX_ZOOM, zoom + ZOOM_STEP);
  if (newZoom !== zoom) {
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    const pointX = (centerX - translateX) / zoom;
    const pointY = (centerY - translateY) / zoom;

    zoom = newZoom;
    translateX = centerX - (pointX * zoom);
    translateY = centerY - (pointY * zoom);
    applyTransform();
  }
});

document.getElementById('zoom-out-btn')?.addEventListener('click', () => {
  const newZoom = Math.max(MIN_ZOOM, zoom - ZOOM_STEP);
  if (newZoom !== zoom) {
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    const pointX = (centerX - translateX) / zoom;
    const pointY = (centerY - translateY) / zoom;

    zoom = newZoom;
    translateX = centerX - (pointX * zoom);
    translateY = centerY - (pointY * zoom);
    applyTransform();
  }
});

document.getElementById('home-btn')?.addEventListener('click', () => {
  centerMap();
});
