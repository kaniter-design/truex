(function (global) {
  'use strict';

  const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  function createInitialState() {
    return {
      theme: 'light',
      homeName: 'Kaniter’s Home',
      activeCameraId: 'frontDoor',
      activeTab: 'Home',
      roomFilter: 'All Home',
      categoryFilter: 'All devices',
      cameras: {
        frontDoor: {
          id: 'frontDoor',
          name: 'Front Door',
          room: 'Entrance',
          isArmed: true,
          status: 'Live · 1080P',
          image: 'assets/images/Cube-QHD-Camera.jpg',
        },
        livingRoom: {
          id: 'livingRoom',
          name: 'Living Room',
          room: 'Living Room',
          isArmed: true,
          status: 'Live · 2K HDR',
          image: 'assets/images/Smart-Camera-4-Compact.png',
        },
      },
      sensors: {
        frontDoor: { id: 'frontDoor', name: 'Front Door', room: 'Entrance', type: 'Door sensor', isOpen: false },
        bedroomWindow: { id: 'bedroomWindow', name: 'Bedroom Window', room: 'Bedroom', type: 'Window sensor', isOpen: false },
      },
      lights: {
        hallway: { id: 'hallway', name: 'Hallway Light', room: 'Entrance', isOn: true, brightness: 75 },
        livingRoom: { id: 'livingRoom', name: 'Living Room Light', room: 'Living Room', isOn: true, brightness: 60 },
      },
      conditions: { pm25: 12, weather: 31, humidity: 52 },
      ir: { target: 'Living Room AC', lastCommand: 'Cooling · 24°C' },
      motionAlert: false,
      activity: [
        { time: 'Now', type: 'system', message: 'All entry points checked secure.' },
        { time: '08:46', type: 'light', message: 'Hallway Light turned on.' },
        { time: '08:25', type: 'camera', message: 'Front Door camera is live.' },
      ],
    };
  }

  function addActivity(state, event) {
    return {
      ...state,
      activity: [{ time: now(), ...event }, ...state.activity].slice(0, 12),
    };
  }

  function deriveSecurity(state) {
    if (state.motionAlert) {
      return {
        level: 'alert',
        label: 'Motion detected',
        detail: `${state.cameras[state.activeCameraId].name} needs attention`,
      };
    }
    const openSensor = Object.values(state.sensors).find((sensor) => sensor.isOpen);
    return openSensor
      ? { level: 'attention', label: 'Attention needed', detail: `${openSensor.name} is open` }
      : { level: 'secure', label: 'Home secure', detail: 'All entry points are closed' };
  }

  function setSensorState(state, sensorId, isOpen) {
    const sensor = state.sensors[sensorId];
    const next = {
      ...state,
      sensors: { ...state.sensors, [sensorId]: { ...sensor, isOpen } },
    };
    return addActivity(next, { type: 'sensor', message: `${sensor.name} ${isOpen ? 'opened' : 'closed'}.` });
  }

  function applyScenario(state, scenario) {
    let next = { ...state, lights: { ...state.lights }, cameras: { ...state.cameras }, ir: { ...state.ir } };
    const setLights = (updates) => {
      Object.entries(updates).forEach(([id, update]) => { next.lights[id] = { ...next.lights[id], ...update }; });
    };
    const setArmed = (isArmed) => {
      Object.keys(next.cameras).forEach((id) => { next.cameras[id] = { ...next.cameras[id], isArmed }; });
    };
    const messages = {
      leavingHome: 'Leaving Home applied · lights off and cameras armed.',
      arrivingHome: 'Arriving Home applied · entry light on and alerts cleared.',
      goodNight: 'Good Night applied · home secured for the evening.',
      movieNight: 'Movie Night applied · lights dimmed and TV ready.',
    };
    if (scenario === 'leavingHome') { setLights({ hallway: { isOn: false }, livingRoom: { isOn: false } }); setArmed(true); }
    if (scenario === 'arrivingHome') { setLights({ hallway: { isOn: true, brightness: 70 } }); setArmed(false); next.motionAlert = false; }
    if (scenario === 'goodNight') { setLights({ hallway: { isOn: false }, livingRoom: { isOn: false } }); setArmed(true); }
    if (scenario === 'movieNight') { setLights({ livingRoom: { isOn: true, brightness: 25 } }); next.ir.lastCommand = 'Movie Night · TV on'; }
    return addActivity(next, { type: 'scenario', message: messages[scenario] || 'Scenario applied.' });
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>'"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character]));
  }

  function conditionStatus(key, value) {
    if (key === 'pm25') return value <= 25 ? 'Good' : value <= 50 ? 'Moderate' : 'High';
    if (key === 'humidity') return value >= 40 && value <= 65 ? 'Comfortable' : 'Check';
    return value <= 34 ? 'Warm' : 'Hot';
  }

  function controlStateText(controlId, isChecked) {
    if (controlId === 'front-door-control' || controlId === 'window-control') return isChecked ? 'Open' : 'Closed';
    return isChecked ? 'On' : 'Off';
  }

  function renderHome(state) {
    const security = deriveSecurity(state);
    const camera = state.cameras[state.activeCameraId];
    const conditionCards = [
      ['PM2.5', state.conditions.pm25, 'µg/m³', 'pm25'],
      ['Temperature', state.conditions.weather, '°C', 'weather'],
      ['Humidity', state.conditions.humidity, '%', 'humidity'],
    ].map(([name, value, unit, key]) => `<article class="condition-cell">
      <span class="condition-name">${name}</span>
      <div class="condition-val-row">
        <strong class="condition-num">${value}</strong><span class="condition-unit">${unit}</span>
      </div>
      <span class="condition-badge condition-badge-${key}">${conditionStatus(key, value)}</span>
    </article>`).join('');

    const activities = state.activity.slice(0, 3).map((item) => `<div class="activity-item">
      <span class="activity-dot activity-dot-${escapeHtml(item.type || 'system')}"></span>
      <span class="activity-text">${escapeHtml(item.message)}</span>
      <time class="activity-time">${escapeHtml(item.time)}</time>
    </div>`).join('');

    const scenarioButtons = [
      ['leavingHome', 'Leaving Home', '🔒'],
      ['arrivingHome', 'Arriving Home', '🏡'],
      ['goodNight', 'Good Night', '🌙'],
      ['movieNight', 'Movie Night', '🎬']
    ].map(([id, label, icon]) => `<button class="scenario-btn" data-mobile-scenario="${id}"><span class="scenario-btn-icon">${icon}</span><span>${label}</span></button>`).join('');

    const cameraButtons = Object.values(state.cameras).map((item) => `
      <button class="camera-pill ${item.id === state.activeCameraId ? 'active' : ''}" data-mobile-camera="${item.id}">
        <span class="camera-pill-status"></span>
        <span>${escapeHtml(item.name)}</span>
      </button>
    `).join('');

    const navTabs = [
      { id: 'Home', label: 'Home', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>' },
      { id: 'Devices', label: 'Devices', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>' },
      { id: 'AI', label: 'AI', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4"/><path d="m4.93 4.93 2.83 2.83"/><path d="M2 12h4"/><path d="m4.93 19.07 2.83-2.83"/><path d="M12 22v-4"/><path d="m19.07 19.07-2.83-2.83"/><path d="M22 12h-4"/><path d="m19.07 4.93-2.83 2.83"/></svg>' },
      { id: 'Activity', label: 'Activity', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>' },
      { id: 'Add-ons', label: 'Add-ons', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>' },
    ];

    const tabs = navTabs.map((t) => `
      <button class="nav-item ${state.activeTab === t.id ? 'active' : ''}" data-tab="${t.id}" aria-label="${t.label}">
        <span class="nav-icon">${t.icon}</span>
        <span class="nav-label">${t.label}</span>
      </button>
    `).join('');

    const securityIcon = security.level === 'secure' 
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>'
      : security.level === 'attention'
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';

    return `<div class="mobile-app ${state.theme}">
      <header class="mobile-header">
        <div class="mobile-header-text">
          <div class="mobile-header-meta">
            <span class="brand-badge">TrueX Living</span>
            <span class="home-presence-dot"></span>
          </div>
          <h2 class="mobile-home-title">${escapeHtml(state.homeName)}</h2>
          <p class="mobile-sub">A clearer, safer view of home</p>
        </div>
        <div class="profile-avatar" role="button" aria-label="Account and Home Settings" tabindex="0">
          <span class="profile-initial">TX</span>
        </div>
      </header>

      <section class="status-card ${security.level}" aria-live="assertive">
        <div class="status-icon-box">${securityIcon}</div>
        <div class="status-content">
          <strong class="status-heading">${security.label}</strong>
          <span class="status-sub">${escapeHtml(security.detail)}</span>
        </div>
        ${security.level === 'alert' ? '<button class="status-action-btn" data-action="acknowledge">Acknowledge</button>' : ''}
      </section>

      <section class="mobile-section">
        <div class="mobile-section-head">
          <h3>Quick scenarios</h3>
        </div>
        <div class="mobile-scenarios" role="toolbar" aria-label="Lifestyle Scenarios">
          ${scenarioButtons}
        </div>
      </section>

      <section class="mobile-section camera-section">
        <div class="mobile-section-head">
          <h3>Live security</h3>
          <div class="camera-switcher" role="tablist" aria-label="Camera Switcher">
            ${cameraButtons}
          </div>
        </div>
        
        <article class="camera-hero" aria-label="Selected live camera">
          <div class="camera-media-wrap">
            <img class="camera-img" src="${escapeHtml(camera.image)}" alt="${escapeHtml(camera.name)} product camera stream">
            <div class="camera-overlay-lighting"></div>
          </div>
          <div class="camera-meta-overlay">
            <div class="camera-status-tag">
              <span class="live-beacon"></span>
              <span>${camera.status}</span>
              <span class="camera-mode-tag">${camera.isArmed ? 'ARMED' : 'HOME'}</span>
            </div>
            <div class="camera-caption">
              <h3 class="camera-title">${escapeHtml(camera.name)}</h3>
              <p class="camera-sub">${escapeHtml(camera.room)} · Active feed</p>
            </div>
          </div>
        </article>
      </section>

      <section class="mobile-section">
        <div class="mobile-section-head">
          <h3>Home conditions</h3>
          <span class="section-badge">Sensor telemetry</span>
        </div>
        <div class="condition-strip">
          ${conditionCards}
        </div>
      </section>

      <section class="mobile-section">
        <div class="mobile-section-head">
          <h3>Quick controls</h3>
          <span class="section-badge">Favorites</span>
        </div>
        <div class="favorites">
          <article class="favorite-card">
            <div class="favorite-info">
              <div class="favorite-icon-bulb ${state.lights.hallway.isOn ? 'active' : ''}">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>
              </div>
              <div>
                <strong class="favorite-title">${escapeHtml(state.lights.hallway.name)}</strong>
                <span class="favorite-state">${state.lights.hallway.isOn ? `On · ${state.lights.hallway.brightness}%` : 'Off'}</span>
              </div>
            </div>
            <button class="favorite-toggle ${state.lights.hallway.isOn ? 'is-active' : ''}" data-mobile-light="hallway" aria-label="Toggle Hallway Light">
              ${state.lights.hallway.isOn ? 'Turn Off' : 'Turn On'}
            </button>
          </article>

          <article class="favorite-card">
            <div class="favorite-info">
              <div class="favorite-icon-ac">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="20" height="12" x="2" y="6" rx="2"/><path d="M6 12h.01"/><path d="M10 12h.01"/><path d="M14 12h.01"/><path d="M18 12h.01"/></svg>
              </div>
              <div>
                <strong class="favorite-title">${escapeHtml(state.ir.target)}</strong>
                <span class="favorite-state">${escapeHtml(state.ir.lastCommand)}</span>
              </div>
            </div>
            <button class="favorite-toggle" data-mobile-ir="Power" aria-label="Send Power to AC">
              Power
            </button>
          </article>
        </div>
      </section>

      <section class="mobile-section activity-section">
        <div class="mobile-section-head">
          <h3>Recent activity</h3>
          <button class="section-link-btn" data-tab="Activity">View log</button>
        </div>
        <div class="activity-list">
          ${activities}
        </div>
      </section>

      <nav class="mobile-nav" aria-label="Mobile navigation">
        ${tabs}
      </nav>
    </div>`;
  }

  function renderSecondaryView(state) {
    const navTabs = [
      { id: 'Home', label: 'Home', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>' },
      { id: 'Devices', label: 'Devices', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>' },
      { id: 'AI', label: 'AI', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4"/><path d="m4.93 4.93 2.83 2.83"/><path d="M2 12h4"/><path d="m4.93 19.07 2.83-2.83"/><path d="M12 22v-4"/><path d="m19.07 19.07-2.83-2.83"/><path d="M22 12h-4"/><path d="m19.07 4.93-2.83 2.83"/></svg>' },
      { id: 'Activity', label: 'Activity', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>' },
      { id: 'Add-ons', label: 'Add-ons', icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>' },
    ];

    const tabs = navTabs.map((t) => `
      <button class="nav-item ${state.activeTab === t.id ? 'active' : ''}" data-tab="${t.id}" aria-label="${t.label}">
        <span class="nav-icon">${t.icon}</span>
        <span class="nav-label">${t.label}</span>
      </button>
    `).join('');

    const subTitles = {
      Devices: 'Organize and manage all connected smart devices by room and type.',
      AI: 'Smart home intelligence with ambient insights and scene proposals.',
      Activity: 'Complete, timestamped audit log of all security and device events.',
      'Add-ons': 'Curated extensions, hardware accessories, and partner integrations.',
    };

    let contentHtml = '';

    if (state.activeTab === 'Devices') {
      contentHtml = `
        <div class="devices-view-wrap">
          <div class="devices-filter-bar">
            <span class="devices-filter-chip active">${escapeHtml(state.roomFilter)}</span>
            <span class="devices-filter-chip">${escapeHtml(state.categoryFilter)}</span>
          </div>
          <div class="devices-grid">
            <article class="device-item-card">
              <div class="device-thumb"><img src="assets/images/Cube-QHD-Camera.jpg" alt="Front Door Camera"></div>
              <div class="device-details">
                <strong>${escapeHtml(state.cameras.frontDoor.name)}</strong>
                <span>Entrance · ${state.cameras.frontDoor.status}</span>
              </div>
              <span class="device-tag">Online</span>
            </article>
            <article class="device-item-card">
              <div class="device-thumb"><img src="assets/images/Smart-Camera-4-Compact.png" alt="Living Room Camera"></div>
              <div class="device-details">
                <strong>${escapeHtml(state.cameras.livingRoom.name)}</strong>
                <span>Living Room · ${state.cameras.livingRoom.status}</span>
              </div>
              <span class="device-tag">Online</span>
            </article>
            <article class="device-item-card">
              <div class="device-thumb"><img src="assets/images/Smart-Light-Bulb.jpg" alt="Smart Light Bulb"></div>
              <div class="device-details">
                <strong>${escapeHtml(state.lights.hallway.name)}</strong>
                <span>Entrance · ${state.lights.hallway.isOn ? 'On (75%)' : 'Off'}</span>
              </div>
              <button class="mini-action-btn" data-mobile-light="hallway">Toggle</button>
            </article>
          </div>
        </div>
      `;
    } else if (state.activeTab === 'AI') {
      contentHtml = `
        <div class="ai-view-wrap">
          <div class="ai-hero-card">
            <div class="ai-badge">TrueX AI Engine</div>
            <h3>Home Pattern Intelligence</h3>
            <p>Every morning at 08:30 you apply Leaving Home. Would you like to automate this schedule?</p>
            <button class="ai-confirm-btn" data-scenario="leavingHome">Activate Automation</button>
          </div>
        </div>
      `;
    } else if (state.activeTab === 'Activity') {
      contentHtml = `
        <div class="activity-full-wrap">
          <div class="activity-list">
            ${state.activity.map((item) => `<div class="activity-item">
              <span class="activity-dot activity-dot-${escapeHtml(item.type || 'system')}"></span>
              <span class="activity-text">${escapeHtml(item.message)}</span>
              <time class="activity-time">${escapeHtml(item.time)}</time>
            </div>`).join('')}
          </div>
        </div>
      `;
    } else {
      contentHtml = `
        <div class="addons-view-wrap">
          <div class="addon-card">
            <h4>TrueX Cloud Video Backup</h4>
            <p>30-day encrypted rolling camera footage backup for all devices.</p>
            <span class="addon-status">Active Plan</span>
          </div>
          <div class="addon-card">
            <h4>24/7 Security Patrol Dispatch</h4>
            <p>Direct integration with certified rapid response teams.</p>
            <span class="addon-status-pending">Available</span>
          </div>
        </div>
      `;
    }

    return `<div class="mobile-app ${state.theme}">
      <header class="mobile-header">
        <div class="mobile-header-text">
          <div class="mobile-header-meta">
            <span class="brand-badge">TrueX Living</span>
          </div>
          <h2 class="mobile-home-title">${state.activeTab}</h2>
          <p class="mobile-sub">${subTitles[state.activeTab] || 'Overview'}</p>
        </div>
        <div class="profile-avatar" role="button" aria-label="Account Settings" tabindex="0">
          <span class="profile-initial">TX</span>
        </div>
      </header>

      <section class="secondary-content-wrap">
        ${contentHtml}
      </section>

      <nav class="mobile-nav" aria-label="Mobile navigation">
        ${tabs}
      </nav>
    </div>`;
  }

  function renderApp(state) {
    if (typeof document === 'undefined') return '';
    const mount = document.getElementById('phone-preview');
    if (!mount) return '';
    mount.innerHTML = state.activeTab === 'Home' ? renderHome(state) : renderSecondaryView(state);
    syncControls(state);
    return mount.innerHTML;
  }

  function syncControls(state) {
    if (typeof document === 'undefined') return;
    const text = (id, value) => { const element = document.getElementById(id); if (element) element.textContent = value; };
    const value = (id, current) => { const element = document.getElementById(id); if (element && document.activeElement !== element) element.value = current; };
    const checked = (id, current) => { const element = document.getElementById(id); if (element) element.checked = current; };
    value('theme-control', state.theme); value('home-name-control', state.homeName); value('camera-control', state.activeCameraId); value('camera-name-control', state.cameras[state.activeCameraId].name); value('room-filter', state.roomFilter); value('category-filter', state.categoryFilter);
    checked('front-door-control', state.sensors.frontDoor.isOpen); checked('window-control', state.sensors.bedroomWindow.isOpen); checked('hallway-toggle', state.lights.hallway.isOn); checked('living-room-toggle', state.lights.livingRoom.isOn);
    value('hallway-dimmer', state.lights.hallway.brightness); value('living-room-dimmer', state.lights.livingRoom.brightness); value('pm25-control', state.conditions.pm25); value('weather-control', state.conditions.weather); value('humidity-control', state.conditions.humidity); value('ir-target', state.ir.target);
    text('hallway-light-label', `${state.lights.hallway.isOn ? 'On' : 'Off'} · ${state.lights.hallway.brightness}%`); text('living-room-light-label', `${state.lights.livingRoom.isOn ? 'On' : 'Off'} · ${state.lights.livingRoom.brightness}%`);
    document.querySelectorAll('.switch').forEach((switchControl) => { const checkbox = switchControl.querySelector('input'); const label = switchControl.querySelector('b'); if (checkbox && label) label.textContent = controlStateText(checkbox.id, checkbox.checked); });
  }

  let toastTimer;
  function showToast(message) {
    if (typeof document === 'undefined') return;
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message; toast.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  function mountBrowserPrototype() {
    let state = createInitialState();
    const update = (next, message) => { state = next; renderApp(state); if (message) showToast(message); };
    const control = document.getElementById('controller');
    if (!control) return;
    renderApp(state);
    control.addEventListener('input', (event) => {
      const { id, value, checked } = event.target;
      if (id === 'home-name-control') state = { ...state, homeName: value };
      if (id === 'camera-name-control') state = { ...state, cameras: { ...state.cameras, [state.activeCameraId]: { ...state.cameras[state.activeCameraId], name: value } } };
      if (id === 'hallway-dimmer' || id === 'living-room-dimmer') { const lightId = id === 'hallway-dimmer' ? 'hallway' : 'livingRoom'; state = { ...state, lights: { ...state.lights, [lightId]: { ...state.lights[lightId], brightness: Number(value) } } }; }
      if (id === 'pm25-control' || id === 'weather-control' || id === 'humidity-control') { const key = id.replace('-control', '').replace('pm25', 'pm25'); state = { ...state, conditions: { ...state.conditions, [key]: Number(value) } }; }
      renderApp(state);
    });
    control.addEventListener('change', (event) => {
      const { id, value, checked } = event.target;
      if (id === 'theme-control') state = { ...state, theme: value };
      if (id === 'camera-control') state = { ...state, activeCameraId: value };
      if (id === 'room-filter') state = { ...state, roomFilter: value };
      if (id === 'category-filter') state = { ...state, categoryFilter: value };
      if (id === 'front-door-control') state = setSensorState(state, 'frontDoor', checked);
      if (id === 'window-control') state = setSensorState(state, 'bedroomWindow', checked);
      if (id === 'hallway-toggle' || id === 'living-room-toggle') { const lightId = id === 'hallway-toggle' ? 'hallway' : 'livingRoom'; state = addActivity({ ...state, lights: { ...state.lights, [lightId]: { ...state.lights[lightId], isOn: checked } } }, { type: 'light', message: `${state.lights[lightId].name} turned ${checked ? 'on' : 'off'}.` }); }
      if (id === 'ir-target') state = { ...state, ir: { ...state.ir, target: value } };
      renderApp(state);
    });
    document.addEventListener('click', (event) => {
      const button = event.target.closest('button'); if (!button) return;
      if (button.dataset.scenario || button.dataset.mobileScenario) { const scenario = button.dataset.scenario || button.dataset.mobileScenario; update(applyScenario(state, scenario), button.textContent.trim() + ' applied'); }
      if (button.dataset.action === 'motion') update(addActivity({ ...state, motionAlert: true }, { type: 'motion', message: `Motion detected at ${state.cameras[state.activeCameraId].name}.` }), 'Motion alert added');
      if (button.dataset.action === 'acknowledge' && state.motionAlert) update({ ...state, motionAlert: false }, 'Motion alert acknowledged');
      if (button.dataset.ir || button.dataset.mobileIr) { const command = button.dataset.ir || button.dataset.mobileIr; update(addActivity({ ...state, ir: { ...state.ir, lastCommand: command } }, { type: 'ir', message: `${state.ir.target}: ${command}.` }), `${command} sent`); }
      if (button.dataset.mobileCamera) update({ ...state, activeCameraId: button.dataset.mobileCamera });
      if (button.dataset.mobileLight) { const id = button.dataset.mobileLight; update(addActivity({ ...state, lights: { ...state.lights, [id]: { ...state.lights[id], isOn: !state.lights[id].isOn } } }, { type: 'light', message: `${state.lights[id].name} toggled.` })); }
      if (button.dataset.tab) update({ ...state, activeTab: button.dataset.tab });
    });
  }

  const api = { createInitialState, addActivity, deriveSecurity, setSensorState, applyScenario, controlStateText, renderApp, showToast };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.TrueXPrototype = api;
  if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', mountBrowserPrototype);
})(typeof window !== 'undefined' ? window : globalThis);
