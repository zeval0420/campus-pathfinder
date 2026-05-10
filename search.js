// ═══════════════════════════════════════════════════════════════════════════
//  search.js — Hybrid Search Dropdowns
//  Sets up the auto-complete dropdown menus for the Start and End
//  location inputs in the sidebar.  Supports searching by building name
//  and by room name (if campusData is available).
//  Depends on: state.js, data.js, selection.js (setStart, setEnd)
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Initialises a search-dropdown pair for one of the route endpoints.
 * Renders a filtered list of buildings on focus / input, and calls
 * setStart() or setEnd() when the user picks an item.
 *
 * @param {HTMLInputElement} input    — The text input element.
 * @param {HTMLElement}      dropdown — The dropdown container element.
 * @param {boolean}          isStart  — True for the start input, false for end.
 */
function setupSearchDropdown(input, dropdown, isStart) {

  /**
   * Renders the dropdown list, optionally filtered by the user's typed text.
   * If campusData exists, also searches room names within buildings.
   * @param {string} filterText — Current value of the input (may be empty).
   */
  function renderList(filterText = '') {
    dropdown.innerHTML = '';
    const lowerFilter = filterText.toLowerCase();

    let displayItems = [];

    if (!lowerFilter) {
      // No filter — show all buildings
      BUILDINGS.forEach(b => {
        displayItems.push({ building: b, displayText: b.label });
      });
    } else {
      // Filter by building name, and optionally by room name
      BUILDINGS.forEach(b => {
        let buildingMatched = b.label.toLowerCase().includes(lowerFilter);

        if (buildingMatched) {
          displayItems.push({ building: b, displayText: b.label });
        }

        // If a campusData dictionary is available, also search rooms
        if (typeof campusData !== 'undefined' && campusData[b.label]) {
          const floors = campusData[b.label];
          for (const floor in floors) {
            const rooms = floors[floor];
            for (const room of rooms) {
              if (room.toLowerCase().includes(lowerFilter)) {
                displayItems.push({ building: b, displayText: `${b.label} (${room})` });
              }
            }
          }
        }
      });
    }

    // Empty-state message
    if (displayItems.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'dropdown-item';
      empty.style.color = 'var(--text-muted)';
      empty.textContent = 'No results found';
      dropdown.appendChild(empty);
      return;
    }

    // Build one dropdown item per result
    displayItems.forEach(item => {
      const el = document.createElement('div');
      el.className = 'dropdown-item';
      el.textContent = item.displayText;

      // mousedown fires before blur, so we can still read the dropdown
      el.onmousedown = () => {
        input.value = '';
        dropdown.classList.remove('show');
        if (isStart) {
          if (item.building.id === endId) { showToast('Already selected as end point'); return; }
          setStart(item.building.id);
        } else {
          if (item.building.id === startId) { showToast('Already selected as start point'); return; }
          setEnd(item.building.id);
        }
      };
      dropdown.appendChild(el);
    });
  }

  // Show the dropdown when the input gains focus
  input.addEventListener('focus', () => {
    renderList(input.value);
    dropdown.classList.add('show');
  });

  // Re-render on every keystroke
  input.addEventListener('input', () => {
    renderList(input.value);
  });

  // Hide the dropdown when the input loses focus (with a small delay
  // so that mousedown on a dropdown item fires first).
  // Also resets the input text back to the selected building name if they typed garbage.
  input.addEventListener('blur', () => {
    setTimeout(() => {
      dropdown.classList.remove('show');
      const currentId = isStart ? startId : endId;
      input.value = currentId ? getLabel(currentId) : '';
    }, 150);
  });
}

// ── Initialise both dropdowns ─────────────────────────────────────────────
setupSearchDropdown(startInput, startDropdown, true);
setupSearchDropdown(endInput,  endDropdown,  false);
