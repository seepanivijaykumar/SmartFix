/* =====================================================================
   SMARTFIX APP CONTROLLER (Live Supabase Integration)
   Coordinates Splash -> Landing/Login -> Auth -> Public -> Raise -> Admin
   ===================================================================== */
(function () {
  const Store = window.SmartFixStore;
  const Anim = window.SmartFixAnimations;
  const Voice = window.SmartFixVoice;

  const state = {
    currentView: 'splash',
    authRole: 'public',
    authMode: 'login',
    splashInterval: null,
    draft: {
      category: 'Pothole / Road',
      image: null,
      imageName: '',
      mode: 'text',
      coords: null
    },
    adminFilter: 'All',
    adminCategory: 'All',
    adminSearch: ''
  };

  /* ---------- Utilities ---------- */
  function statusClass(status) {
    if (status === 'In Progress') return 'status-progress';
    if (status === 'Resolved') return 'status-resolved';
    if (status === 'Rejected') return 'status-rejected';
    if (status === 'Withdrawn') return 'status-withdrawn';
    return 'status-pending';
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function setBusy(btn, busy, busyLabel) {
    if (!btn) return;
    if (busy) {
      btn.dataset.origHtml = btn.innerHTML;
      btn.disabled = true;
      btn.style.opacity = '0.72';
      if (busyLabel) btn.innerHTML = `<span>${escapeHtml(busyLabel)}</span>`;
    } else {
      btn.disabled = false;
      btn.style.opacity = '';
      if (btn.dataset.origHtml) btn.innerHTML = btn.dataset.origHtml;
    }
  }

  function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `<span class="toast-dot"></span><span>${escapeHtml(message)}</span>`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateX(30px)';
      el.style.transition = 'all 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 3600);
  }

  function switchView(name) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    const target = document.getElementById(`view-${name}`);
    if (target) target.classList.add('active');
    state.currentView = name;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (name !== 'splash') stopSplashCountdown();
    if (name !== 'complaint') Voice.stop();

    if (name === 'landing') refreshLandingMetrics();
    if (name === 'public') renderPublicDashboard();
    if (name === 'admin') renderAdminDashboard();
  }

  function openModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.add('open');
    m.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.classList.remove('open');
    m.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function startLiveSync() {
    Store.subscribeComplaints(() => {
      if (state.currentView === 'admin') renderAdminDashboard();
      if (state.currentView === 'public') renderPublicDashboard();
      if (state.currentView === 'landing') refreshLandingMetrics();
    });
  }

  /* ---------- Splash Screen Countdown (Sketch 1) ---------- */
  const SPLASH_DURATION = 6000;
  const SPLASH_MESSAGES = [
    'Initializing SmartFix village grid…',
    'Connecting to Supabase cloud database…',
    'Sorting civic problem channels…',
    'Ready! Redirecting to login portal…'
  ];

  function startSplashCountdown() {
    stopSplashCountdown();
    const fill = document.getElementById('splash-progress-fill');
    const countdown = document.getElementById('splash-countdown');
    const statusText = document.getElementById('splash-status-text');
    const start = Date.now();

    state.splashInterval = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, (elapsed / SPLASH_DURATION) * 100);
      const rem = Math.max(0, Math.ceil((SPLASH_DURATION - elapsed) / 1000));
      if (fill) fill.style.width = `${pct}%`;
      if (countdown) countdown.textContent = `${rem}s`;
      if (statusText) {
        const msgIdx = Math.min(SPLASH_MESSAGES.length - 1, Math.floor((pct / 100) * SPLASH_MESSAGES.length));
        statusText.textContent = SPLASH_MESSAGES[msgIdx];
      }
      if (elapsed >= SPLASH_DURATION) {
        stopSplashCountdown();
        const session = Store.getSession();
        if (session) {
          switchView(session.role === 'admin' ? 'admin' : 'public');
        } else {
          switchView('landing');
        }
      }
    }, 100);
  }

  function stopSplashCountdown() {
    clearInterval(state.splashInterval);
    state.splashInterval = null;
  }

  /* ---------- Landing Metrics ---------- */
  async function refreshLandingMetrics() {
    const stats = await Store.getVillageMetrics();
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    set('metric-total', stats.total);
    set('metric-pending', stats.pending);
    set('metric-progress', stats.progress);
    set('metric-resolved', stats.resolved);
  }

  /* ---------- Login Dropdown & Auth Modal (Sketch 2) ---------- */
  function setAuthModalMode(mode) {
    state.authMode = mode;
    const isReg = mode === 'register';
    const isAdmin = state.authRole === 'admin';

    document.getElementById('tab-auth-login').classList.toggle('active', !isReg);
    document.getElementById('tab-auth-register').classList.toggle('active', isReg);
    document.getElementById('auth-name-group').hidden = !isReg;
    document.getElementById('auth-ward-group').hidden = !isReg;
    document.getElementById('auth-error').hidden = true;

    const badge = document.getElementById('auth-role-badge');
    badge.textContent = isAdmin ? 'Admin Portal' : 'Public Account';
    badge.classList.toggle('admin', isAdmin);

    document.getElementById('auth-ward-label').textContent = isAdmin ? 'Department / Designation' : 'Ward / Village Area';
    document.getElementById('auth-ward').placeholder = isAdmin ? 'e.g., Panchayat Officer' : 'e.g., Ward 4, Green Valley';

    document.getElementById('auth-modal-title').textContent = isReg
      ? `Create ${isAdmin ? 'Admin' : 'Public'} Account`
      : 'Welcome Back';
    document.getElementById('auth-modal-subtitle').textContent = isReg
      ? 'Register your name so it appears right on your dashboard'
      : `Log in to your ${isAdmin ? 'Village Admin Command Center' : 'SmartFix Resident Dashboard'}`;

    document.getElementById('auth-submit-btn').textContent = isReg ? 'Create Account & Enter' : 'Log In';
    document.getElementById('auth-switch-label').textContent = isReg ? 'Already have an account?' : "Don't have an account?";
    document.getElementById('btn-auth-switch').textContent = isReg ? 'Log In' : 'Create Account';
  }

  function openAuthForRole(role) {
    state.authRole = role;
    document.getElementById('login-dropdown').classList.remove('open');
    document.getElementById('btn-login-dropdown').setAttribute('aria-expanded', 'false');
    document.getElementById('auth-form').reset();
    setAuthModalMode('login');
    openModal('auth-modal');
  }

  /* ---------- Public Dashboard (Sketch 4 Bottom) ---------- */
  async function renderPublicDashboard(autoExpand) {
    const user = Store.getSession();
    if (!user || user.role !== 'public') {
      switchView('landing');
      return;
    }

    document.getElementById('public-user-name').textContent = user.name;
    const listEl = document.getElementById('public-complaints-list');
    listEl.innerHTML = `<div class="empty-state"><p>Loading your complaints…</p></div>`;

    const myItems = await Store.getComplaintsByUser(user.id);
    const stats = Store.getStats(myItems);

    document.getElementById('pub-stat-total').textContent = stats.total;
    document.getElementById('pub-stat-pending').textContent = stats.pending;
    document.getElementById('pub-stat-progress').textContent = stats.progress;
    document.getElementById('pub-stat-resolved').textContent = stats.resolved;
    document.getElementById('raised-count-pill').textContent = stats.total;

    if (myItems.length === 0) {
      listEl.innerHTML = `
        <div class="empty-state">
          <h3>No complaints raised yet</h3>
          <p>Click <strong>Raise New Complaint</strong> above to photograph an issue and report it with text or voice.</p>
        </div>`;
    } else {
      listEl.innerHTML = myItems.map(c => {
        const hasVoice = Boolean(c.voiceAudio);
        return `
          <button type="button" class="pub-comp-row" data-inspect="${escapeHtml(c.uuid)}">
            <img class="pub-thumb" src="${escapeHtml(c.image)}" alt="${escapeHtml(c.category)}" />
            <div class="comp-id-block">
              <strong>Complaint #${escapeHtml(c.id)}</strong>
              <span>${escapeHtml(c.category)}${hasVoice ? '<span class="voice-chip">Mic Note</span>' : ''}</span>
            </div>
            <div>
              <span class="row-meta-label">Status</span>
              <span class="status-pill ${statusClass(c.status)}">${escapeHtml(c.status)}</span>
            </div>
            <div class="hide-md">
              <span class="row-meta-label">Raised Date</span>
              <span class="mono" style="font-size:0.84rem;color:#cbd5e1;">${Store.formatDate(c.createdAt)}</span>
            </div>
            <span class="row-arrow" aria-label="Open clear view">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
            </span>
          </button>`;
      }).join('');
    }

    listEl.querySelectorAll('[data-inspect]').forEach(btn => {
      btn.addEventListener('click', () => openClearView(btn.dataset.inspect, 'public'));
    });

    if (autoExpand) {
      const trigger = document.getElementById('btn-toggle-raised');
      const panel = document.getElementById('raised-complaints-panel');
      trigger.setAttribute('aria-expanded', 'true');
      panel.classList.add('open');
    }
  }

  /* ---------- Admin Dashboard (Sketch 4 Top) ---------- */
  async function renderAdminDashboard() {
    const user = Store.getSession();
    if (!user || user.role !== 'admin') {
      switchView('landing');
      return;
    }

    document.getElementById('admin-user-name').textContent = user.name;
    const grid = document.getElementById('admin-complaints-grid');
    grid.innerHTML = `<div class="empty-state"><p>Loading village complaint queue…</p></div>`;

    const allItems = await Store.getComplaints();
    const stats = Store.getStats(allItems);

    document.getElementById('adm-stat-total').textContent = stats.total;
    document.getElementById('adm-stat-pending').textContent = stats.pending;
    document.getElementById('adm-stat-progress').textContent = stats.progress;
    document.getElementById('adm-stat-resolved').textContent = stats.resolved;
    document.getElementById('received-count-pill').textContent = stats.total;

    const q = state.adminSearch.trim().toLowerCase();
    const filtered = allItems.filter(c => {
      const okStatus = state.adminFilter === 'All' || c.status === state.adminFilter;
      const okCat = state.adminCategory === 'All' || c.category === state.adminCategory;
      const okSearch = !q ||
        c.id.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.userName.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        (c.description || '').toLowerCase().includes(q);
      return okStatus && okCat && okSearch;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3>${allItems.length === 0 ? 'No complaints received yet' : 'No matching complaints'}</h3>
          <p>${allItems.length === 0
            ? 'When residents submit reports from the Public portal, they will appear here live.'
            : 'Try adjusting your status filter, category, or search term.'}</p>
        </div>`;
      return;
    }

    grid.innerHTML = filtered.map(c => `
      <button type="button" class="admin-comp-card" data-inspect="${escapeHtml(c.uuid)}">
        <div class="comp-card-media">
          <img src="${escapeHtml(c.image)}" alt="${escapeHtml(c.category)} report" />
          <span class="comp-card-id">Comp #${escapeHtml(c.id)}</span>
          <span class="status-pill ${statusClass(c.status)} comp-card-status">${escapeHtml(c.status)}</span>
        </div>
        <div class="comp-card-body">
          <div class="comp-card-cat">
            <span>${escapeHtml(c.category)}</span>
            ${c.voiceAudio ? '<span class="voice-chip">Voice</span>' : ''}
          </div>
          <p class="comp-card-desc">${escapeHtml(c.description || 'Voice note complaint — open to listen')}</p>
          <div class="comp-card-loc">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
            <span>${escapeHtml(c.location)}</span>
          </div>
          <div class="comp-card-foot">
            <span>By ${escapeHtml(c.userName)} • ${Store.formatDate(c.createdAt)}</span>
            <span class="inspect-link">Inspect →</span>
          </div>
        </div>
      </button>
    `).join('');

    grid.querySelectorAll('[data-inspect]').forEach(btn => {
      btn.addEventListener('click', () => openClearView(btn.dataset.inspect, 'admin'));
    });
  }

  /* ---------- Clear View Inspection Modal (Both Roles) ---------- */
  async function openClearView(uuid, viewerRole) {
    const c = await Store.getComplaintByUuid(uuid);
    if (!c) {
      showToast('Could not load complaint details.', 'error');
      return;
    }
    const logs = await Store.getStatusLogs(uuid);

    const coordsHtml = c.coords
      ? `<a class="gps-link" href="https://www.google.com/maps?q=${c.coords.lat},${c.coords.lng}" target="_blank" rel="noopener">
           GPS: ${Number(c.coords.lat).toFixed(5)}, ${Number(c.coords.lng).toFixed(5)} ↗ View on Map
         </a>`
      : `<small style="color:var(--text-dim);font-size:0.76rem;display:block;margin-top:4px;">No GPS coordinates attached</small>`;

    const voiceHtml = c.voiceAudio
      ? `<div style="margin-top:8px;">
           <small style="color:var(--cyan);font-size:0.76rem;display:block;margin-bottom:4px;">Recorded Voice Complaint:</small>
           <audio controls src="${escapeHtml(c.voiceAudio)}"></audio>
         </div>`
      : '';

    const isProgress = c.status === 'In Progress';
    const isResolved = c.status === 'Resolved';

    const logsHtml = logs.length > 0
      ? `<div style="margin-top:10px;display:flex;flex-direction:column;gap:6px;">
           ${logs.map(l => `
             <div style="font-size:0.76rem;color:var(--text-soft);display:flex;justify-content:space-between;gap:8px;">
               <span><strong style="color:#e2e8f0;">${escapeHtml(l.new_status)}</strong>${l.note ? ` — ${escapeHtml(l.note)}` : ''}</span>
               <span class="mono" style="color:var(--text-dim);white-space:nowrap;">${Store.formatDate(l.created_at)}</span>
             </div>`).join('')}
         </div>`
      : '';

    const timelineHtml = `
      <div class="info-box" style="margin-top:14px;">
        <h4>Resolution Progress</h4>
        <div class="timeline">
          <div class="t-step done">1. Raised</div>
          <div class="t-step ${isProgress ? 'current' : isResolved ? 'done' : ''}">2. In Progress</div>
          <div class="t-step ${isResolved ? 'done' : ''}">3. Resolved</div>
        </div>
        ${logsHtml}
      </div>`;

    const adminControls = viewerRole === 'admin'
      ? `<div class="admin-action-box">
           <h4>Admin Review &amp; Action Console</h4>
           <div class="admin-action-row">
             <select id="admin-update-status" class="futuristic-select">
               <option value="Pending" ${c.status === 'Pending' ? 'selected' : ''}>Pending</option>
               <option value="In Progress" ${c.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
               <option value="Resolved" ${c.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
               <option value="Rejected" ${c.status === 'Rejected' ? 'selected' : ''}>Rejected</option>
             </select>
             <button type="button" class="btn btn-primary btn-sm" id="btn-admin-save-update">Save Update</button>
             <button type="button" class="btn btn-danger-soft btn-sm" id="btn-admin-delete">Delete</button>
           </div>
           <textarea id="admin-update-note" rows="2" placeholder="Add remark or action taken (visible to citizen)…">${escapeHtml(c.adminNote || '')}</textarea>
         </div>`
      : `${c.adminNote
          ? `<div class="info-box" style="border-color:rgba(16,185,129,0.4);">
               <h4 style="color:var(--emerald);">Admin Response</h4>
               <p>${escapeHtml(c.adminNote)}</p>
             </div>`
          : ''}
         ${c.status === 'Pending'
          ? `<div style="display:flex;justify-content:flex-end;margin-top:12px;">
               <button type="button" class="btn btn-danger-outline btn-sm" id="btn-public-withdraw">Withdraw This Complaint</button>
             </div>`
          : ''}`;

    const container = document.getElementById('detail-modal-content');
    container.innerHTML = `
      <div class="detail-header-row">
        <h2 id="detail-modal-title">Complaint #${escapeHtml(c.id)}</h2>
        <span class="status-pill ${statusClass(c.status)}">${escapeHtml(c.status)}</span>
        <span class="eyebrow-pill" style="font-size:0.72rem;">${escapeHtml(c.category)}</span>
      </div>
      <p style="font-size:0.84rem;color:var(--text-soft);margin-top:6px;">
        Raised by <strong style="color:#f8fafc;">${escapeHtml(c.userName)}</strong> on <span class="mono">${Store.formatDateTime(c.createdAt)}</span>
      </p>

      <div class="detail-grid">
        <div>
          <div class="detail-photo-wrap">
            <img src="${escapeHtml(c.image)}" alt="Uploaded photograph for complaint ${escapeHtml(c.id)}" />
          </div>
          ${timelineHtml}
        </div>

        <div class="detail-info-stack">
          <div class="info-box">
            <h4>Location Details</h4>
            <p>${escapeHtml(c.location)}</p>
            ${coordsHtml}
          </div>

          <div class="info-box">
            <h4>Description / Voice Complaint</h4>
            <p>${escapeHtml(c.description || 'Resident submitted a voice complaint. Play audio below.')}</p>
            ${voiceHtml}
          </div>

          ${adminControls}
        </div>
      </div>`;

    openModal('detail-modal');

    if (viewerRole === 'admin') {
      const saveBtn = document.getElementById('btn-admin-save-update');
      saveBtn.addEventListener('click', async () => {
        const status = document.getElementById('admin-update-status').value;
        const adminNote = document.getElementById('admin-update-note').value.trim();
        setBusy(saveBtn, true, 'Saving…');
        const res = await Store.updateComplaint(c.uuid, { status, adminNote });
        setBusy(saveBtn, false);
        if (!res.ok) {
          showToast(res.error || 'Update failed.', 'error');
          return;
        }
        showToast(`Complaint #${c.id} updated to ${status}.`, 'success');
        closeModal('detail-modal');
        renderAdminDashboard();
      });

      const delBtn = document.getElementById('btn-admin-delete');
      delBtn.addEventListener('click', async () => {
        setBusy(delBtn, true, 'Deleting…');
        const res = await Store.deleteComplaint(c.uuid);
        setBusy(delBtn, false);
        if (!res.ok) {
          showToast(res.error || 'Delete failed.', 'error');
          return;
        }
        showToast(`Complaint #${c.id} removed from queue.`, 'info');
        closeModal('detail-modal');
        renderAdminDashboard();
      });
    } else {
      const wBtn = document.getElementById('btn-public-withdraw');
      if (wBtn) {
        wBtn.addEventListener('click', async () => {
          setBusy(wBtn, true, 'Withdrawing…');
          const res = await Store.updateComplaint(c.uuid, { status: 'Withdrawn' });
          setBusy(wBtn, false);
          if (!res.ok) {
            showToast(res.error || 'Could not withdraw complaint.', 'error');
            return;
          }
          showToast(`Complaint #${c.id} has been withdrawn.`, 'info');
          closeModal('detail-modal');
          renderPublicDashboard();
        });
      }
    }
  }

  /* ---------- Image Compression Helper ---------- */
  function compressImage(file, maxWidth = 1024, quality = 0.78) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const img = new Image();
        img.onerror = reject;
        img.onload = () => {
          const scale = Math.min(1, maxWidth / img.width);
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function showImagePreview(dataUrl, fileName) {
    state.draft.image = dataUrl;
    state.draft.imageName = fileName;
    document.getElementById('preview-img').src = dataUrl;
    document.getElementById('preview-filename').textContent = fileName;
    document.getElementById('dropzone-empty').hidden = true;
    document.getElementById('dropzone-preview').hidden = false;
  }

  function clearImagePreview() {
    state.draft.image = null;
    state.draft.imageName = '';
    document.getElementById('image-input').value = '';
    document.getElementById('dropzone-empty').hidden = false;
    document.getElementById('dropzone-preview').hidden = true;
  }

  function resetComplaintDraft() {
    document.getElementById('complaint-form').reset();
    clearImagePreview();
    Voice.reset();
    state.draft.coords = null;
    state.draft.mode = 'text';
    state.draft.category = 'Pothole / Road';
    document.querySelectorAll('.cat-chip').forEach((c, i) => c.classList.toggle('active', i === 0));
    document.getElementById('desc-char-count').textContent = '0';
    const gpsEl = document.getElementById('gps-status');
    gpsEl.textContent = 'Optional: click Detect GPS to attach exact latitude & longitude.';
    gpsEl.classList.remove('captured');
    switchDescMode('text');
  }

  function switchDescMode(mode) {
    state.draft.mode = mode;
    const isText = mode === 'text';
    document.getElementById('tab-mode-text').classList.toggle('active', isText);
    document.getElementById('tab-mode-text').setAttribute('aria-selected', String(isText));
    document.getElementById('tab-mode-voice').classList.toggle('active', !isText);
    document.getElementById('tab-mode-voice').setAttribute('aria-selected', String(!isText));
    document.getElementById('panel-text-mode').hidden = !isText;
    document.getElementById('panel-voice-mode').hidden = isText;
    if (isText) Voice.stop();
  }

  /* ---------- Event Wiring ---------- */
  function bindEvents() {
    // Splash controls
    document.getElementById('btn-enter-portal').addEventListener('click', () => {
      stopSplashCountdown();
      const session = Store.getSession();
      switchView(session ? (session.role === 'admin' ? 'admin' : 'public') : 'landing');
    });

    document.getElementById('btn-replay-intro').addEventListener('click', () => {
      switchView('splash');
      startSplashCountdown();
    });

    document.getElementById('landing-brand').addEventListener('click', () => {
      switchView('splash');
      startSplashCountdown();
    });

    document.querySelectorAll('[data-nav="landing"]').forEach(el => {
      el.addEventListener('click', () => switchView('landing'));
    });

    // Login Dropdown (Sketch 2)
    const dd = document.getElementById('login-dropdown');
    const ddBtn = document.getElementById('btn-login-dropdown');
    ddBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = dd.classList.toggle('open');
      ddBtn.setAttribute('aria-expanded', String(open));
    });

    document.addEventListener('click', (e) => {
      if (!dd.contains(e.target)) {
        dd.classList.remove('open');
        ddBtn.setAttribute('aria-expanded', 'false');
      }
    });

    dd.querySelectorAll('[data-role]').forEach(btn => {
      btn.addEventListener('click', () => openAuthForRole(btn.dataset.role));
    });

    document.querySelectorAll('[data-open-role]').forEach(card => {
      card.addEventListener('click', () => openAuthForRole(card.dataset.openRole));
    });

    // Auth Modal tabs & switch
    document.getElementById('tab-auth-login').addEventListener('click', () => setAuthModalMode('login'));
    document.getElementById('tab-auth-register').addEventListener('click', () => setAuthModalMode('register'));
    document.getElementById('btn-auth-switch').addEventListener('click', () => {
      setAuthModalMode(state.authMode === 'login' ? 'register' : 'login');
    });

    document.getElementById('auth-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = document.getElementById('auth-error');
      const submitBtn = document.getElementById('auth-submit-btn');
      const email = document.getElementById('auth-email').value;
      const password = document.getElementById('auth-password').value;
      const name = document.getElementById('auth-name').value;
      const ward = document.getElementById('auth-ward').value;

      errBox.hidden = true;
      setBusy(submitBtn, true, state.authMode === 'register' ? 'Creating account…' : 'Signing in…');

      const res = state.authMode === 'register'
        ? await Store.register({ role: state.authRole, name, email, password, ward })
        : await Store.login({ role: state.authRole, email, password });

      setBusy(submitBtn, false);

      if (!res.ok) {
        errBox.textContent = res.error;
        errBox.hidden = false;
        return;
      }

      closeModal('auth-modal');
      startLiveSync();
      showToast(`Welcome, ${res.user.name}!`, 'success');
      switchView(res.user.role === 'admin' ? 'admin' : 'public');
    });

    // Logout buttons
    document.querySelectorAll('[data-action="logout"]').forEach(btn => {
      btn.addEventListener('click', async () => {
        await Store.logout();
        showToast('Logged out successfully.', 'info');
        switchView('landing');
      });
    });

    // Close modals
    document.querySelectorAll('[data-close]').forEach(btn => {
      btn.addEventListener('click', () => closeModal(btn.dataset.close));
    });
    document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal(backdrop.id);
      });
    });

    // Public Dashboard expand Raised Complaints >
    document.getElementById('btn-toggle-raised').addEventListener('click', function () {
      const expanded = this.getAttribute('aria-expanded') === 'true';
      this.setAttribute('aria-expanded', String(!expanded));
      document.getElementById('raised-complaints-panel').classList.toggle('open', !expanded);
    });

    // Open New Complaint Screen (Sketch 3)
    const openNew = () => {
      resetComplaintDraft();
      switchView('complaint');
    };
    document.getElementById('btn-open-new-complaint').addEventListener('click', openNew);
    document.getElementById('btn-banner-raise').addEventListener('click', openNew);
    document.getElementById('btn-back-to-public').addEventListener('click', () => switchView('public'));
    document.getElementById('complaint-brand').addEventListener('click', () => switchView('public'));

    // Category Chips
    document.querySelectorAll('.cat-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('.cat-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        state.draft.category = chip.dataset.category;
      });
    });

    // Image Dropzone
    const dropzone = document.getElementById('image-dropzone');
    const fileInput = document.getElementById('image-input');

    dropzone.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      fileInput.click();
    });

    dropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fileInput.click();
      }
    });

    ['dragenter', 'dragover'].forEach(ev => {
      dropzone.addEventListener(ev, (e) => {
        e.preventDefault();
        dropzone.classList.add('drag-over');
      });
    });
    ['dragleave', 'drop'].forEach(ev => {
      dropzone.addEventListener(ev, (e) => {
        e.preventDefault();
        dropzone.classList.remove('drag-over');
      });
    });

    dropzone.addEventListener('drop', async (e) => {
      const file = e.dataTransfer && e.dataTransfer.files[0];
      if (!file || !file.type.startsWith('image/')) {
        showToast('Please drop a valid image file (JPG, PNG, WebP).', 'error');
        return;
      }
      const dataUrl = await compressImage(file);
      showImagePreview(dataUrl, file.name);
    });

    fileInput.addEventListener('change', async () => {
      const file = fileInput.files[0];
      if (!file) return;
      const dataUrl = await compressImage(file);
      showImagePreview(dataUrl, file.name);
    });

    document.getElementById('btn-change-photo').addEventListener('click', (e) => {
      e.stopPropagation();
      fileInput.click();
    });

    document.getElementById('btn-remove-photo').addEventListener('click', (e) => {
      e.stopPropagation();
      clearImagePreview();
    });

    document.getElementById('btn-use-sample-photo').addEventListener('click', (e) => {
      e.stopPropagation();
      const mapKey = state.draft.category.includes('Dirt') ? 'sanitation'
        : state.draft.category.includes('Water') ? 'water'
        : state.draft.category.includes('Light') ? 'streetlight'
        : 'pothole';
      showImagePreview(Store.makeSamplePhoto(mapKey), `sample-${mapKey}.svg`);
      showToast('Sample issue image attached!', 'info');
    });

    // Description mode tabs (Text vs Voice Mic)
    document.getElementById('tab-mode-text').addEventListener('click', () => switchDescMode('text'));
    document.getElementById('tab-mode-voice').addEventListener('click', () => switchDescMode('voice'));

    document.getElementById('complaint-description').addEventListener('input', (e) => {
      document.getElementById('desc-char-count').textContent = e.target.value.length;
    });

    // Voice Recording controls
    document.getElementById('btn-mic-record').addEventListener('click', () => Voice.toggle(showToast));
    document.getElementById('btn-delete-recording').addEventListener('click', () => Voice.reset());

    // GPS Detection
    document.getElementById('btn-detect-gps').addEventListener('click', () => {
      const gpsEl = document.getElementById('gps-status');
      if (!navigator.geolocation) {
        gpsEl.textContent = 'Geolocation is not supported by this browser. Enter landmark manually.';
        return;
      }
      gpsEl.textContent = 'Detecting your village GPS coordinates…';
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          state.draft.coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          gpsEl.textContent = `GPS locked: ${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`;
          gpsEl.classList.add('captured');
          const locInput = document.getElementById('complaint-location');
          if (!locInput.value.trim()) {
            locInput.value = `GPS Pin (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`;
          }
          showToast('Location coordinates attached!', 'success');
        },
        () => {
          gpsEl.textContent = 'Permission denied or GPS unavailable. Please type your landmark above.';
          showToast('Unable to read GPS — type the landmark manually.', 'error');
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    });

    // Withdraw draft (Sketch 3)
    document.getElementById('btn-withdraw-draft').addEventListener('click', () => {
      resetComplaintDraft();
      showToast('Draft withdrawn.', 'info');
      switchView('public');
    });

    // Submit Complaint to Supabase (Sketch 3)
    document.getElementById('complaint-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const user = Store.getSession();
      if (!user) {
        showToast('Please log in first.', 'error');
        switchView('landing');
        return;
      }
      if (Voice.isRecording()) {
        showToast('Please stop the voice recording before submitting.', 'error');
        return;
      }
      if (!state.draft.image) {
        showToast('Please upload or drop an issue photograph first.', 'error');
        return;
      }

      const textDesc = document.getElementById('complaint-description').value.trim();
      const transcript = (document.getElementById('voice-transcript').value || '').trim();
      const voiceAudio = Voice.getAudio();
      const finalDesc = textDesc || transcript;

      if (!finalDesc && !voiceAudio) {
        showToast('Please write a description or record a voice note using the mic.', 'error');
        return;
      }

      const location = document.getElementById('complaint-location').value.trim();
      if (!location) {
        showToast('Please enter the village location or landmark.', 'error');
        document.getElementById('complaint-location').focus();
        return;
      }

      const submitBtn = document.getElementById('btn-submit-complaint');
      setBusy(submitBtn, true, 'Uploading to cloud…');

      const res = await Store.addComplaint({
        user,
        category: state.draft.category,
        description: finalDesc,
        voiceAudio,
        image: state.draft.image,
        location,
        coords: state.draft.coords
      });

      setBusy(submitBtn, false);

      if (!res.ok) {
        showToast(res.error || 'Submission failed.', 'error');
        return;
      }

      showToast(`Complaint #${res.item.id} saved & sent to Village Admin!`, 'success');
      resetComplaintDraft();
      switchView('public');
      renderPublicDashboard(true);
    });

    // Admin Dashboard expand Received Complaints >
    document.getElementById('btn-toggle-received').addEventListener('click', function () {
      const expanded = this.getAttribute('aria-expanded') === 'true';
      this.setAttribute('aria-expanded', String(!expanded));
      document.getElementById('received-complaints-panel').classList.toggle('open', !expanded);
    });

    document.getElementById('btn-admin-refresh').addEventListener('click', () => {
      renderAdminDashboard();
      showToast('Complaint queue synchronized.', 'success');
    });

    // Admin Filters & Search
    document.querySelectorAll('#admin-status-filters .filter-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('#admin-status-filters .filter-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        state.adminFilter = pill.dataset.filter;
        renderAdminDashboard();
      });
    });

    document.getElementById('admin-category-filter').addEventListener('change', (e) => {
      state.adminCategory = e.target.value;
      renderAdminDashboard();
    });

    document.getElementById('admin-search-input').addEventListener('input', (e) => {
      state.adminSearch = e.target.value;
      renderAdminDashboard();
    });
  }

  /* ---------- Bootstrap ---------- */
  document.addEventListener('DOMContentLoaded', async () => {
    Anim.renderSplashScenes();
    Anim.startAmbientCanvas();
    Anim.initQuoteCarousel();
    bindEvents();
    startSplashCountdown();

    if (Store.isCloud) {
      await Store.restoreSession();
      startLiveSync();
    } else {
      showToast('Could not reach Supabase SDK — check internet connection.', 'error');
    }
    refreshLandingMetrics();
  });
})();
