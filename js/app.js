(() => {
  const state = {
    dragons: [],
    filtered: [],
    currentDetailId: null,
    editingId: null
  };

  const els = {
    navButtons: Array.from(document.querySelectorAll('.nav-btn[data-view]')),
    views: Array.from(document.querySelectorAll('.view')),
    messageArea: document.getElementById('message-area'),
    collectionGrid: document.getElementById('collection-grid'),
    emptyState: document.getElementById('empty-state'),
    searchInput: document.getElementById('search-input'),
    filterColor: document.getElementById('filter-color'),
    filterEyes: document.getElementById('filter-eyes'),
    filterMutations: document.getElementById('filter-mutations'),
    emptyAddBtn: document.getElementById('empty-add-btn'),
    navAddBtn: document.getElementById('nav-add'),
    form: document.getElementById('dragon-form'),
    formHeading: document.getElementById('form-heading'),
    formSubmitBtn: document.getElementById('form-submit-btn'),
    formCancelBtn: document.getElementById('form-cancel-btn'),
    dragonId: document.getElementById('dragon-id'),
    dragonName: document.getElementById('dragon-name'),
    dragonImage: document.getElementById('dragon-image'),
    dragonLevel: document.getElementById('dragon-level'),
    mutationCount: document.getElementById('mutation-count'),
    legendaryColor: document.getElementById('legendary-color'),
    legendaryEyes: document.getElementById('legendary-eyes'),
    currentImageWrap: document.getElementById('current-image-wrap'),
    currentImagePreview: document.getElementById('current-image-preview'),
    levelDecrement: document.getElementById('level-decrement'),
    levelIncrement: document.getElementById('level-increment'),
    detailModal: document.getElementById('detail-modal'),
    detailBody: document.getElementById('detail-body'),
    detailClose: document.getElementById('detail-close'),
    detailEditBtn: document.getElementById('detail-edit-btn'),
    detailDeleteBtn: document.getElementById('detail-delete-btn')
  };

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showMessage(text, type = 'success') {
    els.messageArea.innerHTML = '';
    if (!text) return;
    const div = document.createElement('div');
    div.className = `message ${type}`;
    div.textContent = text;
    els.messageArea.appendChild(div);
    window.clearTimeout(showMessage._timer);
    showMessage._timer = window.setTimeout(() => {
      if (div.parentNode) div.parentNode.removeChild(div);
    }, 4000);
  }

  async function apiRequest(url, options = {}) {
    const response = await fetch(url, { cache: 'no-store', ...options });
    let data;
    try {
      data = await response.json();
    } catch {
      throw new Error('Invalid server response.');
    }
    if (!response.ok || data.success === false) {
      throw new Error(data.message || 'Request failed.');
    }
    return data;
  }

  function showView(viewId) {
    els.views.forEach(view => {
      view.classList.toggle('active', view.id === viewId);
    });
    els.navButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === viewId);
    });

    if (viewId === 'collection-view') {
      // Refresh collection when returning to it
      fetchDragons();
    }
  }

  function setFormMode(mode, dragon = null) {
    state.editingId = mode === 'edit' && dragon ? Number(dragon.id) : null;
    els.form.reset();
    els.dragonId.value = state.editingId ? String(state.editingId) : '';
    els.dragonLevel.value = '1';
    els.mutationCount.value = '0';
    els.legendaryColor.checked = false;
    els.legendaryEyes.checked = false;
    els.dragonImage.value = '';
    els.currentImageWrap.classList.add('hidden');
    els.currentImagePreview.src = '';
    els.currentImagePreview.alt = 'Current dragon image';

    if (mode === 'edit' && dragon) {
      els.formHeading.textContent = 'Edit Dragon';
      els.formSubmitBtn.textContent = 'Save Changes';
      els.dragonName.value = dragon.name || '';
      els.dragonLevel.value = String(dragon.level ?? 1);
      els.mutationCount.value = String(dragon.mutation_count ?? 0);
      els.legendaryColor.checked = Number(dragon.legendary_color) === 1;
      els.legendaryEyes.checked = Number(dragon.legendary_eyes) === 1;
      if (dragon.image_path) {
        els.currentImageWrap.classList.remove('hidden');
        els.currentImagePreview.src = dragon.image_path;
        els.currentImagePreview.alt = `${dragon.name} current image`;
      }
    } else {
      els.formHeading.textContent = 'Add Dragon';
      els.formSubmitBtn.textContent = 'Register Dragon';
    }
  }

  function getFilters() {
    return {
      search: els.searchInput.value.trim().toLowerCase(),
      color: els.filterColor.value,
      eyes: els.filterEyes.value,
      mutations: els.filterMutations.value
    };
  }

  function applyFilters() {
    const { search, color, eyes, mutations } = getFilters();
    state.filtered = state.dragons.filter(dragon => {
      const nameMatch = !search || String(dragon.name || '').toLowerCase().includes(search);
      const colorMatch = color === 'all' || String(dragon.legendary_color) === color;
      const eyesMatch = eyes === 'all' || String(dragon.legendary_eyes) === eyes;
      const mutationMatch = mutations === 'all' || String(dragon.mutation_count) === mutations;
      return nameMatch && colorMatch && eyesMatch && mutationMatch;
    });
    renderCollection();
  }

  function renderCollection() {
    els.collectionGrid.innerHTML = '';

    if (state.dragons.length === 0) {
      els.emptyState.classList.remove('hidden');
      els.emptyState.querySelector('h3').textContent = 'No dragons registered yet';
      els.emptyState.querySelector('p').textContent = 'Your collection is empty. Add your first dragon to begin the encyclopedia.';
      els.emptyAddBtn.classList.remove('hidden');
      return;
    }

    if (state.filtered.length === 0) {
      els.emptyState.classList.remove('hidden');
      els.emptyState.querySelector('h3').textContent = 'No matching dragons';
      els.emptyState.querySelector('p').textContent = 'Try adjusting your search or filters.';
      els.emptyAddBtn.classList.add('hidden');
      return;
    }

    els.emptyState.classList.add('hidden');

    state.filtered.forEach(dragon => {
      const card = document.createElement('article');
      card.className = 'dragon-card';
      card.tabIndex = 0;
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', `View details for ${dragon.name}`);
      card.dataset.id = String(dragon.id);

      const badges = [];
      if (Number(dragon.legendary_color) === 1) badges.push('<span class="badge gold">Legendary Color</span>');
      if (Number(dragon.legendary_eyes) === 1) badges.push('<span class="badge gold">Legendary Eyes</span>');
      if (badges.length === 0) badges.push('<span class="badge">No Legendary Attributes</span>');

      const imageHtml = dragon.image_path
        ? `<img src="${escapeHtml(dragon.image_path)}" alt="${escapeHtml(dragon.name)}">`
        : `<div class="card-placeholder">No Image</div>`;

      card.innerHTML = `
        <div class="card-image-wrap">${imageHtml}</div>
        <div class="card-body">
          <h3>${escapeHtml(dragon.name)}</h3>
          <p class="card-meta">Level: ${Number(dragon.level)} &nbsp;|&nbsp; Mutations: ${Number(dragon.mutation_count)}</p>
          <div class="badges">${badges.join('')}</div>
        </div>
      `;

      card.addEventListener('click', () => openDetail(dragon.id));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openDetail(dragon.id);
        }
      });

      els.collectionGrid.appendChild(card);
    });
  }

  async function fetchDragons() {
    try {
      const data = await apiRequest('api/get_dragons.php');
      state.dragons = Array.isArray(data.dragons) ? data.dragons : [];
      applyFilters();
    } catch (err) {
      state.dragons = [];
      state.filtered = [];
      renderCollection();
      showMessage(err.message || 'Could not load dragons. Check that XAMPP and the database are set up.', 'error');
    }
  }

  function renderDetail(dragon) {
    state.currentDetailId = Number(dragon.id);
    const imageHtml = dragon.image_path
      ? `<img src="${escapeHtml(dragon.image_path)}" alt="${escapeHtml(dragon.name)}">`
      : `<div class="card-placeholder">No Image</div>`;

    els.detailBody.innerHTML = `
      <div class="detail-image-wrap">${imageHtml}</div>
      <div class="detail-info">
        <h3 id="detail-name">${escapeHtml(dragon.name)}</h3>
        <ul class="detail-list">
          <li><strong>Level:</strong> ${Number(dragon.level)}</li>
          <li><strong>Mutation Count:</strong> ${Number(dragon.mutation_count)}</li>
          <li><strong>Legendary Color:</strong> ${Number(dragon.legendary_color) === 1 ? 'Yes' : 'No'}</li>
          <li><strong>Legendary Eyes:</strong> ${Number(dragon.legendary_eyes) === 1 ? 'Yes' : 'No'}</li>
        </ul>
      </div>
    `;
    els.detailModal.classList.remove('hidden');
  }

  async function openDetail(id) {
    try {
      const data = await apiRequest(`api/get_dragon.php?id=${encodeURIComponent(id)}`);
      renderDetail(data.dragon);
    } catch (err) {
      showMessage(err.message || 'Failed to load dragon details.', 'error');
    }
  }

  function closeDetail() {
    els.detailModal.classList.add('hidden');
    state.currentDetailId = null;
    els.detailBody.innerHTML = '';
  }

  function clampLevel(value) {
    const n = Number.parseInt(value, 10);
    if (Number.isNaN(n)) return 1;
    return Math.min(40, Math.max(1, n));
  }

  async function handleFormSubmit(event) {
    event.preventDefault();

    const name = els.dragonName.value.trim();
    const level = clampLevel(els.dragonLevel.value);
    const mutation = Number.parseInt(els.mutationCount.value, 10);
    els.dragonLevel.value = String(level);

    if (!name) {
      showMessage('Dragon name is required.', 'error');
      els.dragonName.focus();
      return;
    }
    if (Number.isNaN(mutation) || mutation < 0 || mutation > 5) {
      showMessage('Mutation count must be between 0 and 5.', 'error');
      return;
    }

    const isEdit = Boolean(state.editingId);
    const url = isEdit ? 'api/update_dragon.php' : 'api/create_dragon.php';
    const formData = new FormData(els.form);
    formData.set('name', name);
    formData.set('level', String(level));
    formData.set('mutation_count', String(mutation));
    // Ensure checkbox values are consistent (backend treats missing as 0)
    if (!els.legendaryColor.checked) formData.delete('legendary_color');
    if (!els.legendaryEyes.checked) formData.delete('legendary_eyes');
    if (isEdit) formData.set('id', String(state.editingId));

    els.formSubmitBtn.disabled = true;
    try {
      const data = await apiRequest(url, { method: 'POST', body: formData });
      showMessage(data.message || (isEdit ? 'Dragon updated.' : 'Dragon registered.'), 'success');
      setFormMode('create');
      showView('collection-view');
    } catch (err) {
      showMessage(err.message || 'Failed to save dragon.', 'error');
    } finally {
      els.formSubmitBtn.disabled = false;
    }
  }

  async function handleDelete() {
    if (!state.currentDetailId) return;
    const dragon = state.dragons.find(d => Number(d.id) === Number(state.currentDetailId));
    const name = dragon ? dragon.name : 'this dragon';
    const confirmed = window.confirm(`Delete "${name}"? This action cannot be undone.`);
    if (!confirmed) return;

    const formData = new FormData();
    formData.set('id', String(state.currentDetailId));

    try {
      const data = await apiRequest('api/delete_dragon.php', { method: 'POST', body: formData });
      showMessage(data.message || 'Dragon deleted.', 'success');
      closeDetail();
      fetchDragons();
    } catch (err) {
      showMessage(err.message || 'Failed to delete dragon.', 'error');
    }
  }

  async function handleEditFromDetail() {
    if (!state.currentDetailId) return;
    try {
      const data = await apiRequest(`api/get_dragon.php?id=${encodeURIComponent(state.currentDetailId)}`);
      closeDetail();
      setFormMode('edit', data.dragon);
      showView('form-view');
      els.navButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.view === 'form-view'));
    } catch (err) {
      showMessage(err.message || 'Failed to load dragon for editing.', 'error');
    }
  }

  function bindEvents() {
    els.navButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const viewId = btn.dataset.view;
        if (viewId === 'form-view' && !state.editingId) {
          setFormMode('create');
        }
        // If clicking Add Dragon nav while not explicitly editing, ensure create mode
        if (btn.id === 'nav-add') {
          setFormMode('create');
        }
        showView(viewId);
      });
    });

    els.emptyAddBtn.addEventListener('click', () => {
      setFormMode('create');
      showView('form-view');
    });

    [els.searchInput, els.filterColor, els.filterEyes, els.filterMutations].forEach(el => {
      const eventName = el === els.searchInput ? 'input' : 'change';
      el.addEventListener(eventName, applyFilters);
    });

    els.form.addEventListener('submit', handleFormSubmit);

    els.formCancelBtn.addEventListener('click', () => {
      setFormMode('create');
      showView('collection-view');
    });

    els.levelDecrement.addEventListener('click', () => {
      els.dragonLevel.value = String(clampLevel(Number(els.dragonLevel.value || 1) - 1));
    });
    els.levelIncrement.addEventListener('click', () => {
      els.dragonLevel.value = String(clampLevel(Number(els.dragonLevel.value || 1) + 1));
    });
    els.dragonLevel.addEventListener('blur', () => {
      els.dragonLevel.value = String(clampLevel(els.dragonLevel.value));
    });

    els.detailClose.addEventListener('click', closeDetail);
    els.detailModal.addEventListener('click', (e) => {
      if (e.target && e.target.dataset && e.target.dataset.close === 'modal') {
        closeDetail();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !els.detailModal.classList.contains('hidden')) {
        closeDetail();
      }
    });

    els.detailEditBtn.addEventListener('click', handleEditFromDetail);
    els.detailDeleteBtn.addEventListener('click', handleDelete);
  }

  function init() {
    bindEvents();
    setFormMode('create');
    fetchDragons();
  }

  init();
})();
