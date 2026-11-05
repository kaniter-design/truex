/**
 * TrueX Smart Home Hub - State Management & Interaction Engine (Streamlined Pro)
 * Specification-compliant Plain JavaScript Implementation
 */

(function () {
  'use strict';

  // Load persisted widget settings if available
  let savedWidgets = null;
  try {
    const rawWidgets = localStorage.getItem('truex_widgets_visible');
    if (rawWidgets) savedWidgets = JSON.parse(rawWidgets);
  } catch (e) {}

  // --- 1. CENTRAL STATE STORE ---
  const state = {
    // Theme & Global (Default: Light Mode per TrueX CI)
    theme: 'light',
    language: 'th',
    homeName: 'บ้านของฉัน',
    // Profile card ในแฮมเบอร์เกอร์เมนู: ชื่อโปรไฟล์แก้ไขได้ + รูปอัปโหลดได้ + รหัสบัญชี (ซ่อน/แสดงด้วย eye)
    profile: (() => {
      const defaults = {
        displayName: 'trueX_สมชาย',
        avatar: null,
        truexAccount: '1092435782041',
        loginId: 'somchai.m@trueid.net'
      };
      try {
        const saved = localStorage.getItem('truex_profile');
        if (saved) return Object.assign({}, defaults, JSON.parse(saved));
      } catch (e) { /* ignore corrupt storage */ }
      return defaults;
    })(),
    activeTab: 'home', // 'home' | 'devices' | 'ai' | 'activity' | 'addons'
    simulationPreset: 'full',
    isLoggedIn: true,
    activeScenario: 'arrive',
    scenarioActions: {
      arrive: { hallway: true, livingRoom: false, ac: false, clearAlert: true, security: false, brightness: 80 },
      leave: { hallway: false, livingRoom: false, ac: false, clearAlert: false, security: true, brightness: 0 },
      night: { hallway: false, livingRoom: false, ac: false, clearAlert: false, security: true, brightness: 0 },
      movie: { hallway: false, livingRoom: true, ac: true, clearAlert: false, security: false, brightness: 20 }
    },
    // User-created scenes (Scene Builder)
    customScenes: [],
    // Smart Automations & Routines
    automations: [
      { id: 'auto-morning', name: 'ตื่นนอนยามเช้า', schedule: 'ทุกวันจันทร์ - ศุกร์ • 07:00', icon: 'ph-sun', desc: 'เปิดไฟทางเดิน 50% และปิดระบบตรวจจับ', enabled: true },
      { id: 'auto-leave', name: 'ความปลอดภัยเมื่อไม่อยู่บ้าน', schedule: 'เมื่อสมาชิกออกจากบ้านทุกคน', icon: 'ph-shield-check', desc: 'ล็อคประตู ตรวจจับการเคลื่อนไหว 24 ชม.', enabled: true },
      { id: 'auto-night', name: 'เข้านอนอัตโนมัติ', schedule: 'ทุกวัน • 23:00', icon: 'ph-moon-stars', desc: 'ปิดไฟทั้งหมด และเปิดโหมดเฝ้าระวังรอบบ้าน', enabled: false }
    ],
    hasConnectedDevices: true,
    connectedDeviceIds: ['cam1', 'cam2', 'cam3', 'cam4', 'hallway', 'livingRoom', 'frontDoor', 'bedroomWindow', 'livingAc', 'speaker'],
    // Security & Sensors
    securityHealthIssue: false,
    alertStyle: 'pill', // 'pill' | 'chips' | 'stack' | 'marquee'
    alertSimulationMode: 'none', // 'multi' | 'single' | 'none'
    cameraUpsellStyle: 'bar', // 'bar' | 'pill' | 'strip' | 'none'
    cameraUpsellDismissed: false,
    cameraUpsellCollapsed: false,
    miniApps: {
      'ai-security': { subscribed: true },
      'ai-pet': { subscribed: false },
      'ai-elderly': { subscribed: false }
    },
    miniAppPlacement: 'shelf', // 'shelf' (ปัจจุบัน) | 'docked' (แนบใต้กล้องแต่ละตัว)
    miniAppCustomerProfile: 'mixed', // 'mixed' | 'all' | 'none'
    favoriteLayoutMode: 'bento', // 'bento' | 'classic'
    favoritePreset: '5', // '1' | '3' | '5' | '10' | 'random'
    favoriteCustomList: (() => {
      try {
        const saved = localStorage.getItem('truex_fav_order');
        return saved ? JSON.parse(saved) : null;
      } catch (e) {
        return null;
      }
    })(),
    favoriteNewRows: (() => {
      try {
        const saved = localStorage.getItem('truex_fav_new_rows');
        return saved ? JSON.parse(saved) : {};
      } catch (e) {
        return {};
      }
    })(),
    favoriteRightAlign: (() => {
      try {
        const saved = localStorage.getItem('truex_fav_align');
        return saved ? JSON.parse(saved) : {};
      } catch (e) {
        return {};
      }
    })(),
    favoriteReorderMode: false,
    favoriteCameras: ['cam1', 'cam2', 'cam4'],
    cameraHomeViewMode: 'grid', // 'grid' | 'focus'
    cameraWaterfall: {
      cam1: {
        cloudPlan: 'none', // 'none' | '7days' | '30days'
        aiSecurity: false,
        aiPet: false
      }
    },
    cameraWaterfallTier: 1, // 1 to 5
    dismissedAlertIds: [], // mock alerts acked from hub/sheet; cleared by sim mode or preset
    acknowledgedEventIds: [], // acknowledged without changing physical sensor state
    isAlertCollapsed: false,
    currentAlertIndex: 0,
    sensors: {
      frontDoor: { id: 'frontDoor', name: 'ประตูหน้า', room: 'ทางเข้าหน้าบ้าน', type: 'sensor', capabilities: ['security'], open: false, battery: 94 },
      bedroomWindow: { id: 'bedroomWindow', name: 'หน้าต่างห้องนอน', room: 'ห้องนอน', type: 'sensor', capabilities: ['security', 'pm25'], open: false, battery: 88 },
      smokeDetect: { id: 'smokeDetect', name: 'ตรวจจับควัน', room: 'ห้องครัว', type: 'sensor', capabilities: ['security'], open: false, safe: true, battery: 96 }
    },
    motion: {
      alertActive: false,
      acknowledged: true,
      location: 'Cube QHD Camera หน้าบ้าน',
      timestamp: null
    },

    // Camera State (household scene previews)
    cameras: {
      activeId: 'cam1',
      list: [
        { 
          id: 'cam1', 
          name: 'กล้องหน้าบ้าน Cube QHD', 
          room: 'ทางเข้าหน้าบ้าน',
          capabilities: ['camera', 'motion'], 
          model: 'Cube QHD 4MP (2560×1440P)', 
          status: 'ออนไลน์ • มุมกว้าง เลนส์ 4mm', 
          connectionStatus: 'online',
          supportedServices: ['ai-security', 'cloud'],
          activeServices: [],
          url: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80' 
        },
        { 
          id: 'cam2', 
          name: 'กล้องห้องรับแขก 5 PRO AI', 
          room: 'ห้องรับแขก',
          capabilities: ['camera', 'motion'], 
          model: '5 PRO AI 3K Dual Band', 
          status: 'ออนไลน์ • หมุน 360° AI Tracking', 
          connectionStatus: 'online',
          supportedServices: ['ai-security', 'ai-pet', 'cloud'],
          activeServices: ['ai-security', 'cloud'],
          url: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=80' 
        },
        { 
          id: 'cam3',
          name: 'กล้องโรงจอดรถ Solar',
          room: 'ทางเข้าหน้าบ้าน',
          capabilities: ['camera', 'motion'],
          model: 'Outdoor 2 4G Solar IP65',
          status: 'ออฟไลน์ • ไม่สามารถเชื่อมต่อได้',
          connectionStatus: 'offline',
          supportedServices: ['cloud'],
          activeServices: [],
          url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80' 
        },
        { 
          id: 'cam4',
          name: 'กล้องสัตว์เลี้ยง 4 PRO AI',
          room: 'ห้องนอน',
          capabilities: ['camera', 'motion'],
          model: '4 PRO AI Pan & Tilt (2K)',
          status: 'ออนไลน์ • ตรวจจับสัตว์เลี้ยง AI',
          connectionStatus: 'online',
          supportedServices: ['ai-pet', 'ai-security', 'cloud'],
          activeServices: ['ai-pet'],
          url: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=1200&q=80' 
        }
      ]
    },

    // Lighting Devices
    lights: {
      hallway: { id: 'hallway', name: 'ไฟทางเดิน', room: 'ทางเข้าหน้าบ้าน', type: 'light', capabilities: ['light', 'power', 'brightness'], on: true, brightness: 80, colorTemp: 'Warm White' },
      livingRoom: { id: 'livingRoom', name: 'ไฟห้องรับแขก', room: 'ห้องรับแขก', type: 'light', capabilities: ['light', 'power', 'brightness'], on: false, brightness: 60, colorTemp: 'Daylight' }
    },

    // IR Remote Appliances
    remotes: {
      livingAc: { id: 'livingAc', name: 'แอร์ห้องรับแขก', room: 'ห้องรับแขก', type: 'remote', target: 'เครื่องปรับอากาศ', capabilities: ['climate', 'power', 'temperature'], power: true, temp: 24, mode: 'โหมดเย็น', target: 'เครื่องปรับอากาศ' },
      speaker: { id: 'speaker', name: 'ลำโพงอัจฉริยะ', room: 'ห้องรับแขก', type: 'speaker', capabilities: ['power', 'audio'], power: true, target: 'ลำโพง' }
    },

    // Energy simulation (base values, scaled live by multiplier)
    energy: {
      multiplier: 1,
      activeHorizon: 'daily',
      daily: [10.2, 11.8, 12.4, 9.6, 14.1, 13.2, 12.4],
      weekly: [74.2, 81.5, 68.9, 78.4],
      monthly: [295, 310, 280, 325, 340, 305, 290, 286],
      baseMonth: 286,
      baseCost: 1144
    },

    // Notification preferences (Settings screen)
    notificationPrefs: {
      master: true,
      security: true,
      devices: true,
      services: true
    },

    // Consent management (การจัดการการยินยอม: ความเป็นส่วนตัว + ข้อเสนอภายนอก)
    consentPrefs: {
      usageInsight: true,
      personalization: true,
      partnerOffers: false,
      marketingChannels: false
    },

    // Environmental Conditions / Home Widgets
    conditions: {
      pm25: 18,
      temp: 24,
      humidity: 55
    },
    homeWidgets: {
      visible: (Array.isArray(savedWidgets) && savedWidgets.length) ? savedWidgets : ['pm25', 'temperature', 'humidity', 'energy'],
      available: {
        pm25: { label: 'PM2.5', icon: 'ph-wind', unit: 'µg/m³', source: 'เซนเซอร์คุณภาพอากาศ' },
        temperature: { label: 'อุณหภูมิ', icon: 'ph-thermometer', unit: '°C', source: 'เซนเซอร์ในบ้าน' },
        humidity: { label: 'ความชื้น', icon: 'ph-drop', unit: '%', source: 'เซนเซอร์ในบ้าน' },
        energy: { label: 'การใช้พลังงาน', icon: 'ph-lightning', unit: 'kWh', source: 'Smart Meter', today: 12.4, month: 286, cost: 1144 }
      }
    },
    aiChatHistory: [],

    // Active Filters in Devices View
    deviceFilters: {
      room: 'all',
      category: 'all'
    },
    deviceViewMode: 'grid',

    // Chronological Activity Feed
    activities: [
      { id: 1, text: 'ระบบความปลอดภัยเริ่มทำงาน', time: '09:00', category: 'general' },
      { id: 2, text: 'ไฟทางเดินปรับความสว่างเป็น 80%', time: '09:15', category: 'energy' },
      { id: 3, text: 'ประตูหน้าปิดสนิท', time: '09:30', category: 'security' }
    ],

    // Digital Service Camera Upsell State ('bar' | 'pill' | 'strip' | 'none')
    cameraUpsellStyle: 'bar',
    cameraUpsellCollapsed: false,
    currentUpsellServiceIndex: 0
  };

  const simulationPresets = {
    initial: {
      sensors: {
        frontDoor: { open: false },
        bedroomWindow: { open: false }
      },
      motion: { alertActive: false, acknowledged: true, timestamp: null },
      lights: {
        hallway: { on: false, brightness: 60 },
        livingRoom: { on: false, brightness: 60 }
      },
      remotes: {
        livingAc: { power: false, temp: 24, mode: 'โหมดเย็น' },
        speaker: { power: false }
      },
      conditions: { pm25: null, temp: null, humidity: null },
      activeCamera: null,
      activities: [],
      connected: false,
      widgets: [],
      connectedIds: [],
      loggedIn: false
    },
    firstLogin: {
      sensors: {
        frontDoor: { open: false },
        bedroomWindow: { open: false }
      },
      motion: { alertActive: false, acknowledged: true, timestamp: null },
      lights: {
        hallway: { on: false, brightness: 60 },
        livingRoom: { on: false, brightness: 60 }
      },
      remotes: {
        livingAc: { power: false, temp: 24, mode: 'โหมดเย็น' },
        speaker: { power: false }
      },
      conditions: { pm25: null, temp: null, humidity: null },
      activeCamera: null,
      activities: [],
      connected: false,
      widgets: [],
      connectedIds: [],
      loggedIn: true
    },
    onboarding: {
      sensors: {
        frontDoor: { open: false },
        bedroomWindow: { open: false }
      },
      motion: { alertActive: false, acknowledged: true, timestamp: null },
      lights: {
        hallway: { on: false, brightness: 60 },
        livingRoom: { on: false, brightness: 60 }
      },
      remotes: {
        livingAc: { power: false, temp: 24, mode: 'โหมดเย็น' },
        speaker: { power: false }
      },
      conditions: { pm25: null, temp: null, humidity: null },
      activeCamera: null,
      activities: [],
      connected: false,
      widgets: [],
      connectedIds: [],
      loggedIn: false
    },
    full: {
      sensors: {
        frontDoor: { open: false },
        bedroomWindow: { open: false }
      },
      motion: { alertActive: false, acknowledged: true, timestamp: null },
      lights: {
        hallway: { on: true, brightness: 80 },
        livingRoom: { on: false, brightness: 60 }
      },
      remotes: {
        livingAc: { power: true, temp: 24, mode: 'โหมดเย็น' },
        speaker: { power: true }
      },
      conditions: { pm25: 18, temp: 24, humidity: 55 },
      activeCamera: 'cam1',
      activities: [
        { id: 1, text: 'ระบบความปลอดภัยเริ่มทำงาน', time: '09:00', category: 'general' },
        { id: 2, text: 'ไฟทางเดินปรับความสว่างเป็น 80%', time: '09:15', category: 'energy' },
        { id: 3, text: 'ประตูหน้าปิดสนิท', time: '09:30', category: 'security' }
      ],
      connected: true,
      widgets: ['pm25', 'temperature', 'humidity', 'energy'],
      connectedIds: ['cam1', 'cam2', 'cam3', 'cam4', 'hallway', 'livingRoom', 'frontDoor', 'bedroomWindow', 'livingAc', 'speaker'],
      loggedIn: true
    }
  };

  // --- 2. ACTIVITY LOGGER ---
  function handleAddDeviceRequest(pairingMethod = 'scan') {
    if (!state.isLoggedIn) {
      state.pendingPairingMethod = pairingMethod;
      openAuthGuard('คุณยังไม่ได้เข้าสู่ระบบ กรุณาเข้าสู่ระบบด้วย TrueID เพื่อเริ่มเชื่อมต่อและบันทึกอุปกรณ์ของคุณ');
    } else {
      openAddDevice();
      selectPairingMethod(pairingMethod);
    }
  }

  function addActivity(text, category = 'general') {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
    state.activities.unshift({
      id: Date.now(),
      text: text,
      time: timeStr,
      category: category
    });
  }

  function activitiesToNotiItems(activities) {
    const categoryIconMap = {
      general: 'ph-info',
      security: 'ph-shield-warning',
      energy: 'ph-lightning',
      devices: 'ph-device-mobile',
      automation: 'ph-gear-six'
    };
    return activities.map(a => ({
      id: `activity-${a.id}`,
      type: a.category,
      icon: categoryIconMap[a.category] || 'ph-info',
      title: a.text,
      desc: '',
      time: a.time,
      unread: false,
      cameraId: null,
      isActivity: true
    }));
  }

  // --- 2a. SCROLL LOCK HELPER ---
  function lockScroll() { document.querySelector('.app-scroll-body')?.classList.add('scroll-locked'); }
  function unlockScroll() { document.querySelector('.app-scroll-body')?.classList.remove('scroll-locked'); }

  // --- 2b. TOAST / SNACKBAR SYSTEM ---
  let toastTimer = null;
  function showToast(message, type = 'info') {
    const el = document.getElementById('truexToast');
    if (!el) return;
    clearTimeout(toastTimer);
    const normalizedType = type === 'safe' ? 'success' : type === 'alert' ? 'warning' : type;
    const icons = { success: 'ph-check-circle', info: 'ph-info', warning: 'ph-warning' };
    el.className = `truex-toast toast-${normalizedType}`;
    el.innerHTML = `<i class="ph-bold ${icons[normalizedType] || icons.info}"></i><span>${message}</span>`;
    requestAnimationFrame(() => el.classList.add('show'));
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }
  window.showToast = showToast;

  // --- 3. CORE LOGIC & COMPUTED GETTERS ---
  function getConnectedDevices() {
    const ids = new Set(state.connectedDeviceIds);
    return [
      ...state.cameras.list,
      ...Object.values(state.lights),
      ...Object.values(state.sensors),
      ...Object.values(state.remotes)
    ].filter((device) => ids.has(device.id));
  }

  function hasCapability(capability) {
    return getConnectedDevices().some((device) => (device.capabilities || []).includes(capability));
  }

  const mockAiAlerts = [
    {
      id: 'al-weapon',
      severity: 'critical',
      category: 'security',
      title: 'ตรวจพบบุคคลถือวัตถุต้องสงสัย',
      deviceTitle: 'กล้องหน้าบ้าน • Cube QHD (4MP)',
      location: 'ทางเข้าหน้าบ้าน',
      time: '1 นาทีที่แล้ว',
      aiConfidence: '99%',
      snapshot: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=600&q=80',
      deviceImg: 'assets/products/device-camera-cube.png',
      aiTag: 'AI Human & Weapon',
      icon: 'ph-shield-warning',
      description: 'ระบบตรวจพบบุคคลแปลกหน้าเดินผ่านรั้วหน้าบ้านพร้อมวัตถุคล้ายมีด กล้องบันทึกคลิป 15 วินาทีอัตโนมัติ',
      badgeText: 'ฉุกเฉิน',
      actionText: 'ดูคลิปเหตุการณ์',
      cameraId: 'cam1'
    },
    {
      id: 'al-door',
      severity: 'warning',
      category: 'device',
      title: 'ประตูข้างบ้านเปิดค้างไว้เกินกำหนด',
      deviceTitle: 'เซนเซอร์ประตูข้างบ้าน',
      location: 'ประตูด้านข้าง',
      time: '3 นาทีที่แล้ว',
      aiConfidence: null,
      deviceImg: 'assets/products/door-sensor1.png',
      aiTag: 'เซนเซอร์เปิดค้าง',
      icon: 'ph-door-open',
      description: 'ตรวจพบประตูด้านข้างเปิดค้างไว้เกิน 15 นาที โดยไม่มีความเคลื่อนไหวในบ้าน',
      badgeText: 'เฝ้าระวัง',
      actionText: 'ตรวจเช็คเซนเซอร์'
    },
    {
      id: 'al-fall',
      severity: 'critical',
      category: 'health',
      title: 'ตรวจพบผู้สูงอายุล้มกะทันหัน',
      deviceTitle: 'กล้องห้องรับแขก • 5 PRO AI (3K)',
      location: 'ห้องรับแขก',
      time: '5 นาทีที่แล้ว',
      aiConfidence: '96%',
      snapshot: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=600&q=80',
      deviceImg: 'assets/products/device-camera-5pro.png',
      aiTag: 'AI Fall Detection',
      icon: 'ph-person-simple-throw',
      description: 'ระบบ AI ตรวจจับการล้มและไม่มีการเคลื่อนไหวบริเวณพื้นห้องรับแขกเกิน 30 วินาที',
      badgeText: 'ฉุกเฉิน',
      actionText: 'ดูคลิปเหตุการณ์',
      cameraId: 'cam2'
    },
    {
      id: 'al-smoke',
      severity: 'critical',
      category: 'device',
      title: 'ตรวจพบควันหรือความร้อนผิดปกติ',
      deviceTitle: 'เซนเซอร์ตรวจจับควันอัจฉริยะ',
      location: 'ห้องครัว (Kitchen)',
      time: '8 นาทีที่แล้ว',
      aiConfidence: null,
      deviceImg: 'assets/products/smoke-detect.png',
      aiTag: 'เซนเซอร์ตรวจจับควัน',
      icon: 'ph-fire',
      description: 'เซนเซอร์ตรวจพบควันและความร้อนเพิ่มขึ้นอย่างรวดเร็วในบริเวณห้องครัว',
      badgeText: 'ฉุกเฉิน',
      actionText: 'ตรวจเช็คเซนเซอร์'
    },
    {
      id: 'al-intruder',
      severity: 'warning',
      category: 'security',
      title: 'ตรวจพบบุคคลแปลกหน้าเดินวนเวียน',
      deviceTitle: 'กล้องโรงจอดรถ • Solar 4G',
      location: 'โรงจอดรถ',
      time: '12 นาทีที่แล้ว',
      aiConfidence: '92%',
      snapshot: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80',
      deviceImg: 'assets/products/cctv-solar.png',
      aiTag: 'AI Stranger Detection',
      icon: 'ph-user-focus',
      description: 'พบบุคคลที่ไม่มีในฐานข้อมูลสมาชิก ยืนอยู่บริเวณโรงจอดรถนานผิดปกติ',
      badgeText: 'เฝ้าระวัง',
      actionText: 'ดูคลิปเหตุการณ์',
      cameraId: 'cam3'
    },
    {
      id: 'al-pet',
      serviceId: 'ai-pet',
      severity: 'info',
      category: 'pet',
      title: 'ตรวจพบพฤติกรรมสัตว์เลี้ยงผิดปกติ',
      deviceTitle: 'กล้องห้องรับแขก • 5 PRO AI (3K)',
      location: 'ห้องรับแขก',
      time: '2 นาทีที่แล้ว',
      aiConfidence: '91%',
      snapshot: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=600&q=80',
      deviceImg: 'assets/products/device-camera-5pro.png',
      aiTag: 'AI Pet Care',
      icon: 'ph-paw-print',
      description: 'สัตว์เลี้ยงเห่าต่อเนื่องและเดินวนผิดจังหวะบริเวณโซนโซฟา ระบบ AI แจ้งเตือนเพื่อให้ตรวจสอบอาการผิดปกติ',
      badgeText: 'ทั่วไป',
      actionText: 'ดูคลิปเหตุการณ์',
      cameraId: 'cam2'
    },
    {
      id: 'al-window',
      severity: 'warning',
      category: 'device',
      title: 'หน้าต่างห้องทำงานชั้น 1 ถูกเปิดออก',
      deviceTitle: 'เซนเซอร์หน้าต่างห้องทำงาน',
      location: 'ห้องทำงาน (Study Room)',
      time: '20 นาทีที่แล้ว',
      aiConfidence: null,
      deviceImg: 'assets/products/door-sensor2.png',
      aiTag: 'เซนเซอร์เปิดออก',
      icon: 'ph-browsers',
      description: 'ตรวจพบหน้าต่างห้องทำงานชั้น 1 ถูกเปิดขณะตั้งโหมดไม่อยู่บ้าน (Away)',
      badgeText: 'เฝ้าระวัง',
      actionText: 'ตรวจเช็คเซนเซอร์'
    },
    {
      id: 'al-battery',
      severity: 'info',
      category: 'device',
      title: 'แบตเตอรี่เซนเซอร์ประตูเหลือน้อย',
      deviceTitle: 'เซนเซอร์ประตูหน้าบ้าน',
      location: 'ประตูทางเข้าหลัก',
      time: '35 นาทีที่แล้ว',
      aiConfidence: null,
      deviceImg: 'assets/products/door-sensor1.png',
      aiTag: 'แบตเตอรี่ 18%',
      icon: 'ph-battery-warning',
      description: 'แบตเตอรี่เซนเซอร์ประตูเหลือ 18% แนะนำให้เปลี่ยนถ่าน CR2032 ภายใน 7 วัน',
      badgeText: 'ทั่วไป',
      actionText: 'ตรวจเช็คเซนเซอร์'
    }
  ];

  function getSecurityEvents() {
    if (!state.hasConnectedDevices) {
      return [];
    }
    const acknowledged = new Set(state.acknowledgedEventIds || []);
    const mockPool = mockAiAlerts.filter((e) => !state.dismissedAlertIds.includes(e.id) && !acknowledged.has(e.id));
    const events = state.alertSimulationMode === 'single' ? mockPool.slice(0, 1)
      : state.alertSimulationMode === 'multi' ? [...mockPool]
      : [];

    if (state.sensors.frontDoor.open && !events.some(e => e.id === 'al-door') && !acknowledged.has('live-door')) {
      events.push({ id: 'live-door', key: 'frontDoor', severity: 'warning', category: 'device', title: '🚪 ประตูหน้าบ้านเปิดอยู่', deviceTitle: 'เซนเซอร์ประตูหน้าบ้าน', location: 'เซนเซอร์ประตูหน้า', time: 'เมื่อสักครู่', icon: 'ph-door-open', description: 'ประตูหน้าบ้านเปิดอยู่' });
    }
    if (state.sensors.bedroomWindow.open && !acknowledged.has('live-win')) {
      events.push({ id: 'live-win', key: 'bedroomWindow', severity: 'warning', category: 'device', title: '🪟 หน้าต่างห้องนอนเปิดอยู่', deviceTitle: 'เซนเซอร์หน้าต่างห้องนอน', location: 'เซนเซอร์ห้องนอน', time: 'เมื่อสักครู่', icon: 'ph-browsers', description: 'หน้าต่างห้องนอนเปิดอยู่' });
    }
    if (state.securityHealthIssue && !acknowledged.has('live-health')) {
      events.push({ id: 'live-health', key: 'health', severity: 'warning', category: 'device', title: '⚠️ อุปกรณ์ความปลอดภัยขัดข้อง', deviceTitle: 'ระบบเซนเซอร์ความปลอดภัย', location: 'ระบบเซนเซอร์', time: 'เมื่อสักครู่', icon: 'ph-wrench', description: 'อุปกรณ์ความปลอดภัยขัดข้อง' });
    }
    if (state.motion.alertActive && !state.motion.acknowledged && !acknowledged.has('live-motion')) {
      events.push({ id: 'live-motion', key: 'motion', severity: 'warning', category: 'security', title: 'ตรวจพบการเคลื่อนไหว', deviceTitle: state.motion.location, location: state.motion.location, time: 'เมื่อสักครู่', icon: 'ph-person-simple-walk', description: `กล้องตรวจจับการเคลื่อนไหวบริเวณ ${state.motion.location}` });
    }

    const severityRank = { critical: 0, warning: 1, info: 2 };
    return events.sort((a, b) => (severityRank[a.severity] ?? 3) - (severityRank[b.severity] ?? 3));
  }

  function getCameraServiceIds(camera) {
    if (!camera) return [];
    const serviceState = getCameraServiceState(camera.id);
    return [
      serviceState.cloudPlan && serviceState.cloudPlan !== 'none' ? 'cloud' : null,
      serviceState.aiPet ? 'ai-pet' : null,
      serviceState.aiSecurity ? 'ai-security' : null
    ].filter(Boolean);
  }

  function getEventService(event) {
    if (!event) return null;
    if (event.serviceId) return digitalServicesData[event.serviceId] || null;
    if (!event.cameraId) return null;
    const cam = state.cameras.list.find((c) => c.id === event.cameraId);
    const serviceId = getCameraServiceIds(cam).find(id => id === 'ai-security' || id === 'ai-pet') || null;
    const service = serviceId ? digitalServicesData[serviceId] : null;
    return service && !service.isComingSoon ? service : null;
  }

  function serviceTagHtml(event) {
    const service = getEventService(event);
    if (!service) return '';
    const icon = service.id === 'ai-pet' ? 'ph-paw-print' : 'ph-shield-check';
    return `<span class="service-source-tag svc-${service.id}"><i class="ph-bold ${icon}"></i>${service.title}</span>`;
  }

  function getSecurityStatus() {
    const events = getSecurityEvents();
    const primaryEvent = events[0] || null;
    const connected = state.hasConnectedDevices && (hasCapability('security') || hasCapability('motion'));
    if (!connected) return { secure: false, headline: 'ยังไม่ได้เชื่อมต่อระบบความปลอดภัย', subtext: 'เพิ่มเซนเซอร์หรือกล้องที่รองรับเพื่อเริ่มปกป้องบ้าน', alertActive: false, unconnected: true, events: [], eventCount: 0, extraCount: 0 };
    if (primaryEvent) {
      return {
        secure: false,
        headline: primaryEvent.title,
      subtext: primaryEvent.description,
      alertActive: primaryEvent.severity === 'critical',
      alertTitle: primaryEvent.title,
      affected: primaryEvent.description,
        events,
        primaryEvent,
        eventCount: events.length,
        extraCount: Math.max(0, events.length - 1),
        healthIssue: state.securityHealthIssue
      };
    }
    return {
      secure: true,
      headline: 'บ้านปลอดภัยเรียบร้อย',
      subtext: 'เซนเซอร์ปิดสนิททั้งหมด 2 จุด',
      alertActive: false,
      events: [],
      eventCount: 0,
      extraCount: 0
    };
  }

  // --- 4. RENDERERS ---

  function renderControllerState() {
    const setInputValue = (id, value) => {
      const input = document.getElementById(id);
      if (input && document.activeElement !== input) input.value = value;
    };
    const setButton = (id, text, active, danger = false) => {
      const button = document.getElementById(id);
      if (!button) return;
      const label = button.querySelector('[data-button-label], span');
      if (label) label.textContent = text;
      else {
        [...button.childNodes].forEach((node) => {
          if (node.nodeType === Node.TEXT_NODE) node.remove();
        });
        button.append(document.createTextNode(text));
      }
      button.classList.toggle('active', active && !danger);
      button.classList.toggle('danger-active', danger);
    };

    setButton('ctrlThemeLight', '☀ สว่าง', state.theme === 'light');
    setButton('ctrlThemeDark', '◐ มืด', state.theme === 'dark');
    setButton('ctrlStylePill', 'แบบ 1: Dynamic Pill', state.alertStyle === 'pill');
    setButton('ctrlStyleChips', 'แบบ 2: Grouped Chips', state.alertStyle === 'chips');
    setButton('ctrlStyleStack', 'แบบ 3: Stacked Deck', state.alertStyle === 'stack');
    setButton('ctrlStyleMarquee', 'แบบ 4: AI Marquee', state.alertStyle === 'marquee');

    setButton('ctrlAlertSimMulti', 'หลายเหตุการณ์ (มีด/ล้ม/บุกรุก)', state.alertSimulationMode === 'multi');
    setButton('ctrlAlertSimSingle', '1 เหตุการณ์', state.alertSimulationMode === 'single');
    setButton('ctrlAlertSimNone', 'ไม่มีการแจ้งเตือน', state.alertSimulationMode === 'none');

    setButton('ctrlCamUpsellBar', 'แบบ 1: Capability Bar', state.cameraUpsellStyle === 'bar');
    setButton('ctrlCamUpsellPill', 'แบบ 2: Glass Pill', state.cameraUpsellStyle === 'pill');
    setButton('ctrlCamUpsellStrip', 'แบบ 3: Upgrade Strip', state.cameraUpsellStyle === 'strip');
    setButton('ctrlCamUpsellNone', 'ปิดการแสดงผล (None)', state.cameraUpsellStyle === 'none');

    setButton('ctrlMiniAppPlacementShelf', 'แบบ 1: Shelf แยกแถวล่าง (ปัจจุบัน)', state.miniAppPlacement === 'shelf');
    setButton('ctrlMiniAppPlacementDocked', 'แบบ 2: แนบใต้กล้องแต่ละตัวโดยตรง', state.miniAppPlacement === 'docked');

    setButton('ctrlMiniAppPresetMixed', 'ทั่วไป (มีเฉพาะ Security)', state.miniAppCustomerProfile === 'mixed');
    setButton('ctrlMiniAppPresetAll', 'VIP (ซื้อครบทุกแอป)', state.miniAppCustomerProfile === 'all');
    setButton('ctrlMiniAppPresetNone', 'ลูกค้าใหม่ (ยังไม่เคยซื้อ)', state.miniAppCustomerProfile === 'none');

    const secSub = !!state.miniApps['ai-security']?.subscribed;
    const petSub = !!state.miniApps['ai-pet']?.subscribed;
    setButton('ctrlToggleSecSub', `Security: ${secSub ? 'ซื้อแล้ว' : 'ยังไม่ซื้อ'}`, secSub);
    setButton('ctrlTogglePetSub', `Pet: ${petSub ? 'ซื้อแล้ว' : 'ยังไม่ซื้อ'}`, petSub);
    const lblSec = document.getElementById('lblSecSubStatus');
    if (lblSec) lblSec.textContent = secSub ? 'ซื้อแล้ว' : 'ยังไม่ซื้อ';
    const lblPet = document.getElementById('lblPetSubStatus');
    if (lblPet) lblPet.textContent = petSub ? 'ซื้อแล้ว' : 'ยังไม่ซื้อ';

    setButton('ctrlFavLayoutBento', 'Bento อัจฉริยะ (Adaptive)', state.favoriteLayoutMode === 'bento');
    setButton('ctrlFavLayoutClassic', 'จัตุรัสเดิม (Classic 1:1)', state.favoriteLayoutMode === 'classic');

    setButton('ctrlFavPreset1', '1 ชิ้น', state.favoritePreset === '1');
    setButton('ctrlFavPreset3', '3 ชิ้น', state.favoritePreset === '3');
    setButton('ctrlFavPreset5', '5 ชิ้น', state.favoritePreset === '5');
    setButton('ctrlFavPreset10', '10 ชิ้น', state.favoritePreset === '10');

    setButton('ctrlWaterfallTier1', 'ขั้น 1: ยังไม่มี Cloud (ขาย Cloud 7 วัน)', state.cameraWaterfallTier === 1);
    setButton('ctrlWaterfallTier2', 'ขั้น 2: มี Cloud 7 วัน (ขาย Cloud 30 วัน)', state.cameraWaterfallTier === 2);
    setButton('ctrlWaterfallTier3', 'ขั้น 3: มี Cloud 30 วัน (ขาย AI Security)', state.cameraWaterfallTier === 3);
    setButton('ctrlWaterfallTier4', 'ขั้น 4: มี AI Security (ขาย AI Pet Care)', state.cameraWaterfallTier === 4);
    setButton('ctrlWaterfallTier5', 'ขั้น 5: ซื้อครบทุกบริการ (VIP Covered)', state.cameraWaterfallTier === 5);

    setButton('ctrlDoorBtn', state.sensors.frontDoor.open ? 'เปิดอยู่ (เตือน)' : 'ปิดสนิท (ปกติ)', false, state.sensors.frontDoor.open);
    setButton('ctrlWindowBtn', state.sensors.bedroomWindow.open ? 'เปิดอยู่ (เตือน)' : 'ปิดสนิท (ปกติ)', false, state.sensors.bedroomWindow.open);
    setButton('ctrlSecurityHealthBtn', state.securityHealthIssue ? 'ขัดข้อง' : 'ทำงานปกติ', !state.securityHealthIssue, state.securityHealthIssue);
    document.getElementById('ctrlMotionBtn')?.classList.toggle('danger-active', state.motion.alertActive && !state.motion.acknowledged);
    setButton('ctrlHallwayBtn', state.lights.hallway.on ? 'เปิด' : 'ปิด', state.lights.hallway.on);
    setButton('ctrlLivingLightBtn', state.lights.livingRoom.on ? 'เปิด' : 'ปิด', state.lights.livingRoom.on);
    setButton('ctrlAcPowerBtn', state.remotes.livingAc.power ? 'เปิดแอร์' : 'ปิดแอร์', state.remotes.livingAc.power);
    const setDisabled = (id, disabled) => {
      const control = document.getElementById(id);
      if (control) control.disabled = disabled;
    };
    const hasSecurity = hasCapability('security') || hasCapability('motion');
    const hasLight = hasCapability('light');
    const hasClimate = hasCapability('climate');
    const hasCamera = hasCapability('camera');
    [
      ['ctrlAlertSimMulti', !hasSecurity], ['ctrlAlertSimSingle', !hasSecurity],
      ['ctrlAlertSimNone', !hasSecurity],
      ['ctrlDoorBtn', !hasSecurity], ['ctrlWindowBtn', !hasSecurity],
      ['ctrlMotionBtn', !hasSecurity], ['ctrlAckBtn', !hasSecurity],
      ['ctrlHallwayBtn', !hasLight], ['ctrlHallwayRange', !hasLight],
      ['ctrlLivingLightBtn', !hasLight], ['ctrlLivingRange', !hasLight],
      ['ctrlAcPowerBtn', !hasClimate], ['ctrlTempPlusBtn', !hasClimate],
      ['ctrlTempMinusBtn', !hasClimate],      ['ctrlCamSelect', !hasCamera],
      ['ctrlCamNameInput', !hasCamera],
      ['ctrlCamStatusBtn', !hasCamera]
    ].forEach(([id, disabled]) => setDisabled(id, disabled));
    setInputValue('ctrlPmInput', state.conditions.pm25 ?? '');
    setInputValue('ctrlTempInput', state.conditions.temp ?? '');
    setInputValue('ctrlHumInput', state.conditions.humidity ?? '');

    const energyRange = document.getElementById('ctrlEnergyRange');
    if (energyRange && document.activeElement !== energyRange) {
      energyRange.value = Math.round(state.energy.multiplier * 100);
      energyRange.style.setProperty('--range-progress', `${((state.energy.multiplier * 100 - 50) / 150) * 100}%`);
    }
    const energyTxt = document.getElementById('ctrlEnergyTxt');
    if (energyTxt) energyTxt.textContent = `${state.energy.multiplier.toFixed(1)}×`;

    ['ctrlHallwayRange', 'ctrlLivingRange'].forEach((id, index) => {
      const light = index === 0 ? state.lights.hallway : state.lights.livingRoom;
      const range = document.getElementById(id);
      if (range) {
        range.value = light.brightness;
        range.style.setProperty('--range-progress', `${light.brightness}%`);
      }
    });
    const hallwayLabel = document.getElementById('ctrlHallwayBrightTxt');
    const livingLabel = document.getElementById('ctrlLivingBrightTxt');
    if (hallwayLabel) hallwayLabel.textContent = `${state.lights.hallway.brightness}%`;
    if (livingLabel) livingLabel.textContent = `${state.lights.livingRoom.brightness}%`;

    const acTemp = document.getElementById('ctrlAcTempTxt');
    if (acTemp) acTemp.textContent = `${state.remotes.livingAc.temp}°C`;
    const camSelect = document.getElementById('ctrlCamSelect');
    const activeCam = state.cameras.list.find((camera) => camera.id === state.cameras.activeId);
    if (camSelect) camSelect.value = state.cameras.activeId;
    const camName = document.getElementById('ctrlCamNameInput');
    if (camName && activeCam && document.activeElement !== camName) camName.value = activeCam.name;

    const camStatusBtn = document.getElementById('ctrlCamStatusBtn');
    if (camStatusBtn && activeCam) {
      const cs = activeCam.connectionStatus || 'online';
      const labels = { online: 'ออนไลน์', offline: 'ออฟไลน์', loading: 'กำลังเชื่อมต่อ...', error: 'ขัดข้อง' };
      const icons = { online: 'ph-wifi-high', offline: 'ph-wifi-slash', loading: 'ph-arrows-clockwise', error: 'ph-warning-circle' };
      camStatusBtn.innerHTML = `<i class="ph-bold ${icons[cs]}"></i> ${labels[cs]}`;
      camStatusBtn.classList.toggle('active', cs === 'online');
      camStatusBtn.classList.toggle('danger-active', cs === 'offline' || cs === 'error');
    }

    document.querySelectorAll('[id^="ctrlSc-"]').forEach((button) => button.classList.remove('active'));
    if (state.activeScenario) document.getElementById(`ctrlSc-${state.activeScenario}`)?.classList.add('active');
    document.getElementById('ctrlPresetInitial')?.classList.toggle('active', state.simulationPreset === 'initial');
    document.getElementById('ctrlPresetFirstLogin')?.classList.toggle('active', state.simulationPreset === 'firstLogin');
    document.getElementById('ctrlPresetOnboarding')?.classList.toggle('active', state.simulationPreset === 'onboarding');
    document.getElementById('ctrlPresetFull')?.classList.toggle('active', state.simulationPreset === 'full');

    const currentUpsellStyle = state.cameraUpsellStyle || 'bar';
    document.querySelectorAll('[data-cam-upsell]').forEach(btn => {
      const s = btn.getAttribute('data-cam-upsell');
      btn.classList.toggle('active', s === currentUpsellStyle);
    });

    const hasFav = getActiveFavoriteCameras().length > 0;
    const isMultiFav = hasFav && getActiveFavoriteCameras().length > 1;
    const isSingleFav = hasFav && getActiveFavoriteCameras().length === 1;
    document.querySelectorAll('#ctrlCamGroupFavorited').forEach(btn => btn.classList.toggle('active', isMultiFav));
    document.querySelectorAll('#ctrlCamGroupZeroFav').forEach(btn => btn.classList.toggle('active', !hasFav));
    document.querySelectorAll('#ctrlCamGroupSingleFav').forEach(btn => btn.classList.toggle('active', isSingleFav));
  }

  function renderScenarioState() {
    const section = document.querySelector('#pane-home .home-scenes-section');
    if (!section) return;
    section.hidden = !state.hasConnectedDevices;
  }

  function renderFirstRunState() {
    const setup = document.getElementById('firstRunSetup');
    const isOnboarding = state.simulationPreset === 'onboarding';
    document.querySelector('.app-scroll-body')?.classList.toggle('is-init-state', !state.hasConnectedDevices && !isOnboarding);

    if (setup) setup.hidden = state.hasConnectedDevices || isOnboarding;
    const whyTruex = document.querySelector('.why-truex-section');
    whyTruex?.toggleAttribute('hidden', state.hasConnectedDevices);
    if (whyTruex) whyTruex.classList.toggle('init-compact', !state.hasConnectedDevices);

    const hasCamera = hasCapability('camera');
    const hasFavorite = hasCapability('light') || hasCapability('climate');
    const hasMetric = hasCapability('pm25') || hasCapability('temperature') || hasCapability('humidity');
    const hasScenes = hasFavorite || hasCapability('security');

    // Devices cross-sell section title dynamic update
    const devRecTitle = document.getElementById('devicesRecommendTitle');
    if (devRecTitle) {
      devRecTitle.textContent = state.hasConnectedDevices ? 'อุปกรณ์แนะนำสำหรับบ้านคุณ' : 'อุปกรณ์แนะนำสำหรับเริ่มต้น';
    }

    document.querySelector('.camera-card-section')?.toggleAttribute('hidden', !state.hasConnectedDevices || !hasCamera);
    document.getElementById('homeServiceBannerStrip')?.toggleAttribute('hidden', !state.isLoggedIn);
    document.getElementById('homeFavoritesSection')?.toggleAttribute('hidden', !state.hasConnectedDevices || !hasFavorite);
    document.querySelector('.home-widget-zone')?.toggleAttribute('hidden', !state.hasConnectedDevices || !hasMetric);
    const scenarios = document.querySelector('#pane-home .home-scenes-section');
    if (scenarios) scenarios.hidden = !state.hasConnectedDevices || !hasScenes;

    const aiSummary = document.getElementById('aiAssistantSummary');
    if (aiSummary) {
      aiSummary.innerHTML = state.hasConnectedDevices
        ? `<div class="ai-summary-greeting"><i class="ph-bold ph-sparkle" aria-hidden="true"></i><span>ขณะนี้ระบบตรวจพบว่า:</span></div><ul><li>ไฟทางเดินโถง เปิดอยู่ (80%)</li><li>เซนเซอร์ประตูและหน้าต่างปิดสนิท</li><li>คุณภาพอากาศ PM2.5 = 18 µg/m³ (ดีมาก)</li></ul>`
        : state.isLoggedIn
          ? `<div class="ai-login-banner">
               <strong>เชื่อมต่ออุปกรณ์เครื่องแรกเพื่อเปิดใช้งาน TrueX AI</strong>
               <p class="section-helper">AI จะวิเคราะห์และแนะนำการดูแลบ้านเฉพาะคุณ หลังจากเชื่อมต่ออุปกรณ์เครื่องแรก</p>
               <button type="button" class="auth-btn-primary" onclick="window.appAPI.handleAddDeviceRequest('scan')">
                 <i class="ph-bold ph-plus-circle"></i>
                 <span>เพิ่มอุปกรณ์เครื่องแรก</span>
               </button>
             </div>`
          : `<div class="ai-login-banner">
               <strong>เข้าสู่ระบบเพื่อเริ่มใช้งาน TrueX AI</strong>
               <p class="section-helper">AI จะวิเคราะห์และแนะนำการดูแลบ้านเฉพาะคุณ หลังจากเข้าสู่ระบบ TrueID และเชื่อมต่ออุปกรณ์</p>
               <a href="https://identity.trueid.net/" target="_blank" rel="noopener" class="auth-btn-primary">
                 <i class="ph-bold ph-user-circle"></i>
                 <span>เข้าสู่ระบบด้วย TrueID</span>
               </a>
             </div>`;
    }
    // Hide AI chat section entirely when no devices connected
    const aiChatSection = document.getElementById('aiChatSection');
    if (aiChatSection) aiChatSection.hidden = !state.hasConnectedDevices;
  }

  function renderAll() {
    renderControllerState();
    renderScenariosRail();
    renderScenarioState();
    renderFirstRunState();
    renderHeader();
    renderSecurity();
    renderHomeWidgets();
    renderCamera();
    renderDeviceCards();
    renderGlobalMenu();
    renderNotifications();
    renderMiniAppsZone();
    if (typeof renderV3Direction1 === 'function') {
      renderV3Direction1();
    }
  }

  function setEnergyMultiplier(m) {
    state.energy.multiplier = m;
    const w = state.homeWidgets.available.energy;
    w.today = +(state.energy.daily[state.energy.daily.length - 1] * m).toFixed(1);
    w.month = Math.round(state.energy.baseMonth * m);
    w.cost = Math.round(state.energy.baseCost * m);
    renderHomeWidgets();
    renderControllerState();
  }

  function applySimulationPreset(presetId) {
    const preset = simulationPresets[presetId];
    if (!preset) return;
    Object.entries(preset.sensors).forEach(([id, values]) => Object.assign(state.sensors[id], values));
    Object.entries(preset.lights).forEach(([id, values]) => Object.assign(state.lights[id], values));
    Object.entries(preset.remotes).forEach(([id, values]) => Object.assign(state.remotes[id], values));
    Object.assign(state.motion, preset.motion);
    Object.assign(state.conditions, preset.conditions);
    state.cameras.activeId = preset.activeCamera || state.cameras.list[0]?.id || null;
    state.activities = preset.activities.map((activity) => ({ ...activity }));
    state.activeScenario = presetId === 'initial' ? null : 'arrive';
    state.hasConnectedDevices = preset.connected;
    state.securityHealthIssue = false;
    state.dismissedAlertIds = [];
    state.acknowledgedEventIds = [];
    state.isAlertCollapsed = false;
    state.alertSimulationMode = 'none';
    state.connectedDeviceIds = [...preset.connectedIds];
    state.homeWidgets.visible = [...preset.widgets];
    state.energy.multiplier = 1;
    Object.assign(state.homeWidgets.available.energy, {
      today: state.energy.daily[state.energy.daily.length - 1],
      month: state.energy.baseMonth,
      cost: state.energy.baseCost
    });
    state.simulationPreset = presetId;
    state.isLoggedIn = preset.loggedIn ?? true;
    state.customScenes = [];
    state.favoriteCameras = preset.connectedIds.includes('cam1') ? ['cam1', 'cam2', 'cam4'].filter(id => preset.connectedIds.includes(id)) : [];
    state.cameraWaterfall = {};
    state.cameraWaterfallTier = 1;
    state.cameras.list.forEach((camera) => {
      camera.connectionStatus = camera.id === 'cam3' ? 'offline' : 'online';
    });
    Object.assign(state.notificationPrefs, { master: true, security: true, devices: true, services: true });
    closeCameraServiceSheet();
    closeCameraControl();
    closeServiceDetail();
    closeCameraWall();
    renderAll();
    if (presetId === 'firstLogin') {
      showToast('ยินดีต้อนรับ คุณสมชาย มีสุข', 'success');
    }
    if (presetId === 'onboarding') {
      openFullscreenOnboarding();
    } else {
      closeFullscreenOnboarding();
    }
  }

  // Global & Header
  function renderHeader() {
    const titleEl = document.getElementById('appHomeTitle');
    if (titleEl) titleEl.textContent = state.homeName;
  }

  // Security Status & Multi-Alert Renderer
  function renderSecurityAlerts() {
    const zone = document.getElementById('appAlertZone');
    if (!zone) return;

    const events = getSecurityEvents();
    if (!events.length) {
      zone.innerHTML = '';
      zone.classList.add('collapsed');
      return;
    }
    zone.classList.remove('collapsed');

    // Collapsed: a slim strip keeps the count on screen and re-expands the banner
    if (state.isAlertCollapsed) {
      const primary = events[0];
      const sevClass = primary.severity || 'critical';
      zone.innerHTML = `
        <button type="button" class="alert-collapsed-strip sev-${sevClass}" onclick="window.appAPI.expandAlert(event)" aria-label="มีเหตุการณ์ถูกซ่อน ${events.length} รายการ — ขยายการแจ้งเตือน">
          <span class="alert-live-pulse-dot"></span>
          <span class="alert-collapsed-text">${events.length} เหตุการณ์ถูกซ่อน · ${primary.title}</span>
          <span class="alert-collapsed-action">ขยาย <i class="ph-bold ph-caret-down"></i></span>
        </button>
      `;
      return;
    }

    if (state.currentAlertIndex >= events.length) {
      state.currentAlertIndex = 0;
    }

    const activeEvent = events[state.currentAlertIndex] || events[0];
    const criticalEvents = events.filter(e => e.severity === 'critical');
    const warningEvents = events.filter(e => e.severity === 'warning');
    const infoEvents = events.filter(e => e.severity === 'info' || !e.severity);

    let html = '';

    if (state.alertStyle === 'pill') {
      const sevClass = activeEvent.severity || 'critical';
      html = `
        <div class="alert-pill-capsule sev-${sevClass}" role="alert">
          <div class="alert-pill-center" onclick="window.appAPI.handleAlertClick('${activeEvent.id}')" role="button" tabindex="0" aria-label="ดูรายละเอียดเหตุการณ์ ${activeEvent.title}">
            <div class="alert-pill-header">
              <span class="alert-live-pulse-dot"></span>
              <span class="alert-pill-title">${activeEvent.title}</span>
              <button type="button" class="alert-collapse-btn" onclick="event.stopPropagation(); window.appAPI.collapseAlert(event)" aria-label="ซ่อนการแจ้งเตือน" title="ซ่อน"><i class="ph-bold ph-caret-up"></i></button>
            </div>
            <div class="alert-pill-meta">
              <span class="alert-pill-meta-info">
                <span>${activeEvent.location} • ${activeEvent.time}</span>
                ${serviceTagHtml(activeEvent)}
              </span>
              <span class="alert-pill-nav-group" onclick="event.stopPropagation()">
                <button type="button" class="alert-pill-nav-btn" onclick="window.appAPI.prevAlert(event)" aria-label="เหตุการณ์ก่อนหน้า" title="ก่อนหน้า">
                  <i class="ph-bold ph-caret-left"></i>
                </button>
                <span class="alert-pill-nav-text">${state.currentAlertIndex + 1}/${events.length}</span>
                <button type="button" class="alert-pill-nav-btn" onclick="window.appAPI.nextAlert(event)" aria-label="เหตุการณ์ถัดไป" title="ถัดไป">
                  <i class="ph-bold ph-caret-right"></i>
                </button>
              </span>
            </div>
          </div>
        </div>
      `;
    } else if (state.alertStyle === 'chips') {
      html = `
        <div class="alert-matrix-container" role="region" aria-label="สรุปเหตุการณ์ความปลอดภัย">
          <div class="alert-matrix-head" onclick="window.appAPI.openAlertHubModal()" role="button" tabindex="0" aria-label="ดูรายการเหตุการณ์ทั้งหมด">
            <div class="matrix-beacon-label">
              <span class="alert-live-pulse-dot"></span>
              <span>บันทึกเหตุการณ์ความปลอดภัย</span>
            </div>
            <span class="matrix-total-badge">${events.length} รายการ (ดูทั้งหมด <i class="ph-bold ph-caret-right"></i>)</span>
            <button type="button" class="alert-collapse-btn" onclick="event.stopPropagation(); window.appAPI.collapseAlert(event)" aria-label="ซ่อนการแจ้งเตือน" title="ซ่อน"><i class="ph-bold ph-caret-up"></i></button>
          </div>
          <div class="alert-matrix-grid">
            ${criticalEvents.length ? `
              <div class="matrix-card critical" onclick="event.stopPropagation(); window.appAPI.handleAlertClick('${criticalEvents[0].id}')" role="button" tabindex="0" aria-label="ดูรายละเอียดเหตุการณ์ฉุกเฉิน">
                <div class="matrix-card-title">
                  <span class="matrix-tag-text tag-crit">ฉุกเฉิน (${criticalEvents.length})</span>
                  <i class="ph-bold ${criticalEvents[0].cameraId ? 'ph-play-circle' : 'ph-sliders'}"></i>
                </div>
                <span class="matrix-card-sub">${criticalEvents[0].title}</span>
              </div>
            ` : ''}
            ${warningEvents.length ? `
              <div class="matrix-card warning" onclick="event.stopPropagation(); window.appAPI.handleAlertClick('${warningEvents[0].id}')" role="button" tabindex="0" aria-label="ดูรายละเอียดเหตุการณ์เฝ้าระวัง">
                <div class="matrix-card-title">
                  <span class="matrix-tag-text tag-warn">เฝ้าระวัง (${warningEvents.length})</span>
                  <i class="ph-bold ${warningEvents[0].cameraId ? 'ph-play-circle' : 'ph-sliders'}"></i>
                </div>
                <span class="matrix-card-sub">${warningEvents[0].title}</span>
              </div>
            ` : ''}
            ${infoEvents.length ? `
              <div class="matrix-card info" onclick="event.stopPropagation(); window.appAPI.handleAlertClick('${infoEvents[0].id}')" role="button" tabindex="0" aria-label="ดูรายละเอียดเหตุการณ์ทั่วไป">
                <div class="matrix-card-title">
                  <span class="matrix-tag-text tag-info">ทั่วไป (${infoEvents.length})</span>
                  <i class="ph-bold ${infoEvents[0].cameraId ? 'ph-play-circle' : 'ph-sliders'}"></i>
                </div>
                <span class="matrix-card-sub">${infoEvents[0].title}</span>
              </div>
            ` : ''}
          </div>
        </div>
      `;
    } else if (state.alertStyle === 'stack') {
      const sevClass = activeEvent.severity || 'critical';
      html = `
        <div class="alert-stacked-deck sev-${sevClass}" role="region" aria-label="การ์ดแจ้งเตือนซ้อน">
          ${events.length > 2 ? `<div class="deck-underlay-2 sev-${sevClass}"></div>` : ''}
          ${events.length > 1 ? `<div class="deck-underlay-1 sev-${sevClass}"></div>` : ''}
          <div class="deck-top-card sev-${sevClass}" onclick="window.appAPI.handleAlertClick('${activeEvent.id}')" role="button" tabindex="0" aria-label="ดูรายละเอียดเหตุการณ์ ${activeEvent.title}">
            <div class="deck-card-head">
              <div class="deck-card-main">
                <div class="deck-icon-wrap ${sevClass}">
                  <i class="ph-bold ${activeEvent.icon}"></i>
                </div>
                <div class="deck-meta">
                  <div class="deck-title">${activeEvent.title}</div>
                  <div class="deck-sub">${activeEvent.location} • ${activeEvent.time} ${activeEvent.aiConfidence ? `• AI ${activeEvent.aiConfidence}` : ''} ${serviceTagHtml(activeEvent)}</div>
                </div>
              </div>
              <button type="button" class="deck-btn-expand" onclick="event.stopPropagation(); window.appAPI.openAlertHubModal()" aria-label="ดูประวัติแจ้งเตือนทั้งหมด">ดูทั้งหมด</button>
              <button type="button" class="alert-collapse-btn" onclick="event.stopPropagation(); window.appAPI.collapseAlert(event)" aria-label="ซ่อนการแจ้งเตือน" title="ซ่อน"><i class="ph-bold ph-caret-up"></i></button>
            </div>
            <div class="deck-card-actions" onclick="event.stopPropagation()">
              <span class="deck-counter-badge sev-${sevClass}">${state.currentAlertIndex + 1}/${events.length}</span>
              <button type="button" class="deck-btn-next" onclick="window.appAPI.nextAlert(event)">ถัดไป ❯</button>
            </div>
          </div>
        </div>
      `;
    } else if (state.alertStyle === 'marquee') {
      const sevClass = activeEvent.severity || 'critical';
      html = `
        <div class="alert-live-feed-card sev-${sevClass}" role="alert" onclick="window.appAPI.handleAlertClick('${activeEvent.id}')" role="button" tabindex="0" aria-label="ดูรายละเอียดเหตุการณ์ ${activeEvent.title}">
          <div class="live-feed-header">
            <div class="live-feed-header-left">
              <span class="live-dot-blink"></span>
              <span class="live-feed-cam-name">${activeEvent.deviceTitle || 'TrueX Security'}</span>
            </div>
            <div class="live-feed-header-right">
              <span class="live-feed-time">${activeEvent.time}</span>
              <button type="button" class="alert-collapse-btn" onclick="event.stopPropagation(); window.appAPI.collapseAlert(event)" aria-label="ซ่อนการแจ้งเตือน" title="ซ่อน"><i class="ph-bold ph-caret-up"></i></button>
            </div>
          </div>
          <div class="live-feed-body">
            <div class="live-feed-icon-box ${sevClass}">
              <i class="ph-bold ${activeEvent.icon}"></i>
            </div>
            <div class="live-feed-text-content">
              <h4 class="live-feed-title">${activeEvent.title}</h4>
              <p class="live-feed-desc">${activeEvent.location} • ${activeEvent.aiConfidence ? `AI Confidence ${activeEvent.aiConfidence}` : 'Sensor Alert'} ${serviceTagHtml(activeEvent)}</p>
            </div>
          </div>
          <div class="live-feed-actions" onclick="event.stopPropagation()">
            <button class="live-feed-play-btn" onclick="window.appAPI.handleAlertClick('${activeEvent.id}')">
              <i class="ph-bold ${activeEvent.cameraId ? 'ph-play-circle' : 'ph-sliders'}"></i> ${activeEvent.cameraId ? 'ดูคลิปเหตุการณ์' : 'ตรวจเช็คอุปกรณ์'}
            </button>
            <div class="live-feed-nav-arrows">
              <button class="live-feed-nav-btn" onclick="window.appAPI.prevAlert(event)" aria-label="ก่อนหน้า"><i class="ph-bold ph-caret-left"></i></button>
              <span class="live-feed-nav-text">${state.currentAlertIndex + 1}/${events.length}</span>
              <button class="live-feed-nav-btn" onclick="window.appAPI.nextAlert(event)" aria-label="ถัดไป"><i class="ph-bold ph-caret-right"></i></button>
            </div>
          </div>
        </div>
      `;
    }

    zone.innerHTML = html;
  }

  function renderSecurity() {
    renderSecurityAlerts();
  }

  let isAnimatingAlert = false;

  function collapseAlert(e) {
    if (e) e.stopPropagation();
    if (isAnimatingAlert) return;

    const zone = document.getElementById('appAlertZone');
    if (!zone) {
      state.isAlertCollapsed = true;
      renderSecurity();
      return;
    }

    const startH = zone.offsetHeight;
    state.isAlertCollapsed = true;
    renderSecurity();
    const targetH = zone.offsetHeight;

    if (startH === targetH) return;

    isAnimatingAlert = true;
    const anim = zone.animate([
      { height: `${startH}px` },
      { height: `${targetH}px` }
    ], {
      duration: 320,
      easing: 'cubic-bezier(0.25, 1, 0.5, 1)'
    });

    anim.onfinish = () => {
      isAnimatingAlert = false;
    };
  }

  function expandAlert(e) {
    if (e) e.stopPropagation();
    if (isAnimatingAlert) return;

    const zone = document.getElementById('appAlertZone');
    if (!zone) {
      state.isAlertCollapsed = false;
      renderSecurity();
      return;
    }

    const startH = zone.offsetHeight;
    state.isAlertCollapsed = false;
    renderSecurity();
    const targetH = zone.offsetHeight;

    if (startH === targetH) return;

    isAnimatingAlert = true;
    const anim = zone.animate([
      { height: `${startH}px` },
      { height: `${targetH}px` }
    ], {
      duration: 340,
      easing: 'cubic-bezier(0.16, 1, 0.3, 1)'
    });

    anim.onfinish = () => {
      isAnimatingAlert = false;
    };
  }

  function toggleAlertCollapse(e) {
    if (e) e.stopPropagation();
    if (state.isAlertCollapsed) {
      expandAlert(e);
    } else {
      collapseAlert(e);
    }
  }

  function setAlertStyle(style) {
    state.alertStyle = style;
    renderControllerState();
    renderSecurity();
  }

  function setAlertSimulationMode(mode) {
    state.alertSimulationMode = mode;
    state.dismissedAlertIds = [];
    state.currentAlertIndex = 0;
    state.isAlertCollapsed = false;
    renderControllerState();
    renderSecurity();
  }

  const cameraDigitalServices = [
    {
      id: 'ai-security',
      name: 'AI Security Care',
      tag: 'Security',
      tagClass: 'tag-sec',
      icon: 'ph-shield-check',
      color: '#3b82f6',
      bgGradient: 'linear-gradient(135deg, rgba(59, 130, 246, 0.16) 0%, rgba(99, 102, 241, 0.16) 100%)',
      shortBenefit: 'ตรวจจับผู้บุกรุก & บุคคลแปลกหน้า 24 ชม.',
      fullBenefit: 'ระบบ AI ตรวจจับผู้บุกรุก แยกแยะคนในบ้าน แจ้งเตือนฉุกเฉินเรียลไทม์ พร้อมบันทึกคลาวด์ 7 วัน',
      priceText: 'เริ่มต้น 99.-/ด.',
      actionText: 'ดูบริการ'
    },
    {
      id: 'ai-pet',
      name: 'AI Pet Care',
      tag: 'Pet Care',
      tagClass: 'tag-pet',
      icon: 'ph-paw-print',
      color: '#f59e0b',
      bgGradient: 'linear-gradient(135deg, rgba(245, 158, 11, 0.16) 0%, rgba(239, 68, 68, 0.16) 100%)',
      shortBenefit: 'ตรวจจับพฤติกรรมสัตว์เลี้ยง & เสียงเห่าร้อง',
      fullBenefit: 'AI เฝ้าดูสัตว์เลี้ยง แจ้งเตือนเมื่อสัตว์เลี้ยงเห่าร้องผิดปกติ หรือเดินเข้าพื้นที่เสี่ยงในบ้าน',
      priceText: 'เริ่มต้น 99.-/ด.',
      actionText: 'ดูบริการ'
    },
    {
      id: 'ai-cloud',
      name: 'TrueX Cloud Storage',
      tag: 'Cloud 7 วัน',
      tagClass: 'tag-cloud',
      icon: 'ph-cloud-arrow-up',
      color: '#06b6d4',
      bgGradient: 'linear-gradient(135deg, rgba(6, 182, 212, 0.16) 0%, rgba(59, 130, 246, 0.16) 100%)',
      shortBenefit: 'สำรองวิดีโอบบนคลาวด์ ปลอดภัย 100% ไม่กลัวกล้องหาย',
      fullBenefit: 'บันทึกภาพวิดีโอย้อนหลัง 24 ชม. บนระบบคลาวด์มาตรฐานความปลอดภัยสูง ดูย้อนหลังได้ทุกที่',
      priceText: 'เริ่มต้น 69.-/ด.',
      actionText: 'ดูแพ็กเกจ'
    }
  ];

  let upsellRotateTimer = null;
  function startUpsellRotationTimer() {
    if (upsellRotateTimer) { clearInterval(upsellRotateTimer); upsellRotateTimer = null; }
    // Per-camera single service offer — no auto-rotation across different services
  }

  function setCameraUpsellStyle(style) {
    state.cameraUpsellStyle = style;
    state.cameraUpsellDismissed = false;
    state.cameraUpsellCollapsed = false;
    renderControllerState();
    renderHomeCameraUpsell();
    startUpsellRotationTimer();
  }

  function renderHomeCameraUpsell() {
    const style = state.cameraUpsellStyle || 'bar';
    const barEl = document.getElementById('camCapabilityBar');
    const pillEl = document.getElementById('camStreamCapPill');
    const stripEl = document.getElementById('camUpgradeStrip');
    const compactSelector = document.getElementById('appCamCompactSelector');
    const externalSwitcher = document.getElementById('appCamSwitcher');
    const topLiveBadge = document.getElementById('camTopLiveBadge');
    const bottomLiveTag = document.getElementById('camBottomLiveTag');

    if (!barEl && !pillEl && !stripEl) return;

    const singleCamSvcStrip = document.querySelector('.camera-card > .cam-svc-strip');

    if (!state.hasConnectedDevices || !state.isLoggedIn || style === 'none') {
      if (barEl) { barEl.hidden = true; barEl.style.display = 'none'; }
      if (pillEl) { pillEl.hidden = true; pillEl.style.display = 'none'; }
      if (stripEl) { stripEl.hidden = true; stripEl.style.display = 'none'; }
      if (compactSelector) { compactSelector.hidden = true; }
      if (externalSwitcher) { externalSwitcher.hidden = false; externalSwitcher.style.display = ''; }
      if (topLiveBadge) topLiveBadge.hidden = false;
      if (bottomLiveTag) bottomLiveTag.hidden = true;
      if (singleCamSvcStrip) singleCamSvcStrip.style.display = 'none';
      return;
    }

    const connectedCameras = state.cameras.list.filter((camera) => state.connectedDeviceIds.includes(camera.id));
    const favoritedCameras = getActiveFavoriteCameras()
      .map(id => connectedCameras.find(camera => camera.id === id))
      .filter(Boolean);
    const hasFavorited = favoritedCameras.length > 0;
    const isStackedMode = hasFavorited && favoritedCameras.length > 1;

    // Stacked mode: Every camera has its own docked .cam-svc-strip!
    // External upsell bars must NEVER show up below stacked cards!
    if (isStackedMode) {
      if (barEl) { barEl.hidden = true; barEl.style.display = 'none'; }
      if (pillEl) { pillEl.hidden = true; pillEl.style.display = 'none'; }
      if (stripEl) { stripEl.hidden = true; stripEl.style.display = 'none'; }
      if (compactSelector) compactSelector.hidden = true;
      if (externalSwitcher) { externalSwitcher.hidden = true; externalSwitcher.style.display = 'none'; }
      return;
    }

    const activeCamId = state.cameras.activeId || 'cam1';
    const offer = getCameraUpSellOffer(activeCamId);
    const covered = offer.id === 'fully-covered';
    const pitch = cameraServicePitch[offer.id];
    const tagClass = offer.id === 'ai-pet' ? 'tag-pet' : offer.id === 'ai-security' ? 'tag-sec' : 'tag-cloud';
    const canShowSelector = !hasFavorited && connectedCameras.length > 1;

    // Style 1: Capability Bar (Clean hardware-software strip attached to the card)
    if (style === 'bar') {
      if (compactSelector) compactSelector.hidden = !canShowSelector;
      if (externalSwitcher) { externalSwitcher.hidden = true; externalSwitcher.style.display = 'none'; }
      if (barEl) { barEl.hidden = true; barEl.style.display = 'none'; }
      if (pillEl) { pillEl.hidden = true; pillEl.style.display = 'none'; }
      if (stripEl) { stripEl.hidden = true; stripEl.style.display = 'none'; }
      if (topLiveBadge) topLiveBadge.hidden = false;
      if (bottomLiveTag) bottomLiveTag.hidden = true;
      if (singleCamSvcStrip) singleCamSvcStrip.style.display = '';
      return;
    }

    // Style 2: In-Stream Glass Badge / Capability Pill (COLLAPSIBLE, Single Offer)
    if (style === 'pill') {
      if (singleCamSvcStrip) singleCamSvcStrip.style.display = 'none';
      if (compactSelector) compactSelector.hidden = true;
      if (externalSwitcher) { externalSwitcher.hidden = true; externalSwitcher.style.display = 'none'; }
      if (barEl) { barEl.hidden = true; barEl.style.display = 'none'; }
      if (stripEl) { stripEl.hidden = true; stripEl.style.display = 'none'; }
      if (topLiveBadge) topLiveBadge.hidden = true;
      if (bottomLiveTag) bottomLiveTag.hidden = false;

      if (pillEl) {
        pillEl.hidden = false;
        pillEl.style.display = '';
        if (state.cameraUpsellCollapsed) {
          pillEl.classList.add('is-collapsed');
          pillEl.innerHTML = `
            <div class="cam-pill-collapsed-icon" title="มีบริการ TrueX แนะนำ (แตะเพื่อกางออก)">
              <i class="ph-bold ph-sparkle"></i>
              <span class="cam-pill-ping" aria-hidden="true"></span>
            </div>
          `;
          pillEl.onclick = (e) => {
            e.stopPropagation();
            state.cameraUpsellCollapsed = false;
            renderHomeCameraUpsell();
          };
        } else if (covered) {
          pillEl.classList.remove('is-collapsed');
          pillEl.innerHTML = `
            <div class="cam-pill-expanded-content">
              <span class="cam-pill-chip tag-sec"><i class="ph-bold ph-seal-check"></i> ครบแล้ว</span>
              <span class="cam-pill-text">สมัครครบทุกบริการดิจิทัลแล้ว</span>
            </div>
          `;
          pillEl.onclick = (e) => {
            e.stopPropagation();
            showToast('กล้องตัวนี้มีครบทุกบริการแล้ว', 'success');
          };
        } else if (pitch) {
          pillEl.classList.remove('is-collapsed');
          pillEl.innerHTML = `
            <div class="cam-pill-expanded-content" title="แตะเพื่อดูรายละเอียด ${pitch.name}">
              <span class="cam-pill-chip ${tagClass}"><i class="ph-bold ${pitch.icon}"></i> ${pitch.name}</span>
              <span class="cam-pill-text">${pitch.benefits[0]}</span>
            </div>
            <button type="button" class="cam-pill-collapse-btn" aria-label="พับเก็บเป็นปุ่มกลม" title="พับเก็บ">
              <i class="ph-bold ph-caret-left"></i>
            </button>
          `;
          pillEl.querySelector('.cam-pill-collapse-btn')?.addEventListener('click', (e) => {
            e.stopPropagation();
            state.cameraUpsellCollapsed = true;
            renderHomeCameraUpsell();
          });
          pillEl.onclick = (e) => {
            if (e.target.closest('.cam-pill-collapse-btn')) return;
            e.stopPropagation();
            window.appAPI.openCameraServiceSheet(activeCamId);
          };
        }
      }
      return;
    }

    // Style 3: Smart Upgrade Strip (Single Service Micro-Bar)
    if (style === 'strip') {
      if (singleCamSvcStrip) singleCamSvcStrip.style.display = 'none';
      if (compactSelector) compactSelector.hidden = true;
      if (externalSwitcher) { externalSwitcher.hidden = true; externalSwitcher.style.display = 'none'; }
      if (barEl) { barEl.hidden = true; barEl.style.display = 'none'; }
      if (pillEl) { pillEl.hidden = true; pillEl.style.display = 'none'; }
      if (topLiveBadge) topLiveBadge.hidden = false;
      if (bottomLiveTag) bottomLiveTag.hidden = true;

      if (stripEl) {
        stripEl.hidden = false;
        stripEl.style.display = '';
      if (covered) {
        stripEl.style.display = '';
        stripEl.innerHTML = `
            <div class="cam-upgrade-carousel" id="camUpgradeCarousel">
              <div class="cam-upgrade-strip-card is-covered">
                <div class="cam-upgrade-icon-wrap">
                  <i class="ph-bold ph-seal-check"></i>
                </div>
                <div class="cam-upgrade-info">
                  <span class="cam-upgrade-title">ครบทุกบริการ</span>
                  <span class="cam-upgrade-sep">·</span>
                  <span class="cam-upgrade-sub">กล้องนี้สมัครครบทุกบริการดิจิทัลแล้ว</span>
                </div>
              </div>
            </div>
          `;
          stripEl.onclick = () => showToast('กล้องตัวนี้มีครบทุกบริการแล้ว', 'success');
        } else if (pitch) {
          stripEl.style.display = '';
          stripEl.innerHTML = `
            <div class="cam-upgrade-carousel" id="camUpgradeCarousel">
              <div class="cam-upgrade-strip-card">
                <div class="cam-upgrade-icon-wrap">
                  <i class="ph-bold ${pitch.icon}"></i>
                </div>
                <div class="cam-upgrade-info">
                  <span class="cam-upgrade-title">${pitch.name}</span>
                  <span class="cam-upgrade-sep">·</span>
                  <span class="cam-upgrade-sub">${pitch.benefits[0]}</span>
                </div>
                <div class="cam-upgrade-actions">
                  <span class="cam-upgrade-btn">
                    <span>${pitch.price}</span>
                    <i class="ph-bold ph-caret-right"></i>
                  </span>
                </div>
              </div>
            </div>
          `;
          stripEl.onclick = () => window.appAPI.openCameraServiceSheet(activeCamId);
        }
      }
      return;
    }
  }

  function nextAlert(e) {
    if (e) e.stopPropagation();
    const events = getSecurityEvents();
    if (!events.length) return;
    state.currentAlertIndex = (state.currentAlertIndex + 1) % events.length;
    renderSecurityAlerts();
  }

  function prevAlert(e) {
    if (e) e.stopPropagation();
    const events = getSecurityEvents();
    if (!events.length) return;
    state.currentAlertIndex = (state.currentAlertIndex - 1 + events.length) % events.length;
    renderSecurityAlerts();
  }

  let activeHubFilter = 'all';

  function renderAlertHubContent(filter = activeHubFilter) {
    activeHubFilter = filter;
    const body = document.getElementById('alertHubBody');
    const sub = document.getElementById('alertHubCountSub');
    if (!body) return;

    const allEvents = getSecurityEvents();
    const critEvents = allEvents.filter(e => e.severity === 'critical');
    const warnEvents = allEvents.filter(e => e.severity === 'warning');
    const infoEvents = allEvents.filter(e => e.severity === 'info' || !e.severity);

    // Update counts in tabs
    const cntAll = document.getElementById('hubCntAll');
    const cntCrit = document.getElementById('hubCntCrit');
    const cntWarn = document.getElementById('hubCntWarn');
    const cntInfo = document.getElementById('hubCntInfo');
    if (cntAll) cntAll.textContent = allEvents.length;
    if (cntCrit) cntCrit.textContent = critEvents.length;
    if (cntWarn) cntWarn.textContent = warnEvents.length;
    if (cntInfo) cntInfo.textContent = infoEvents.length;

    // Update unread count badge
    const countBadge = document.getElementById('alertHubUnreadCount');
    if (countBadge) {
      countBadge.textContent = allEvents.length ? `${allEvents.length} รายการ` : 'ปลอดภัย';
    }

    // Update active tab styling
    document.querySelectorAll('#alertHubFilterRail .noti-pill').forEach(pill => {
      pill.classList.toggle('active', pill.dataset.hubFilter === activeHubFilter);
    });

    let displayEvents = allEvents;
    if (activeHubFilter === 'critical') displayEvents = critEvents;
    else if (activeHubFilter === 'warning') displayEvents = warnEvents;
    else if (activeHubFilter === 'info') displayEvents = infoEvents;

    if (!displayEvents.length) {
      body.innerHTML = `
        <div class="alert-hub-empty">
          <div class="alert-hub-empty-icon">
            <i class="ph-bold ph-shield-check"></i>
          </div>
          <div class="alert-hub-empty-title">ไม่มีเหตุการณ์ตกค้าง</div>
          <div class="alert-hub-empty-sub">ระบบรักษาความปลอดภัยและกล้อง AI ทำงานปกติ บ้านของคุณปลอดภัยเรียบร้อย</div>
        </div>
      `;
      return;
    }

    body.innerHTML = `
      <div class="noti-card-group alert-hub-card-group">
        ${displayEvents.map(ev => {
          const isCamera = !!ev.cameraId;
          const snapshotUrl = ev.snapshot || (isCamera ? (state.cameras.list.find(c => c.id === ev.cameraId)?.url || 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=400&q=80') : null);
          const sevLabels = { critical: 'ฉุกเฉิน', warning: 'เฝ้าระวัง', info: 'ทั่วไป' };
          const sevClass = ev.severity || 'info';

          return `
            <div class="noti-item alert-hub-item ${isCamera ? 'has-clip' : ''}" id="hub-item-${ev.id}" onclick="${isCamera ? `window.appAPI.openQuickClipModal('${ev.id}')` : `window.appAPI.closeAlertHubModal(); showToast('อุปกรณ์: ${ev.deviceTitle}', 'info');`}" role="button" tabindex="0">
              
              <div class="noti-item-main">
                ${isCamera ? `
                  <div class="noti-thumb-media">
                    <img src="${snapshotUrl}" alt="${ev.title}" class="noti-thumb-img" loading="lazy" />
                    <div class="noti-thumb-play"><i class="ph-fill ph-play"></i></div>
                    <span class="noti-thumb-duration">0:15</span>
                  </div>
                ` : `
                  <div class="noti-icon type-${sevClass === 'critical' ? 'security' : 'device'}">
                    <i class="ph-bold ${ev.icon || 'ph-broadcast'}"></i>
                  </div>
                `}

                <div class="noti-meta">
                  <div class="noti-header-row">
                    <span class="noti-title">${ev.title}</span>
                    <span class="noti-time">${ev.time}</span>
                  </div>
                  <p class="noti-desc">${serviceTagHtml(ev)}${ev.deviceTitle || 'TrueX Device'} • ${ev.location}</p>
                </div>
              </div>

              <div class="noti-item-actions-full" onclick="event.stopPropagation()">
                <div class="noti-action-left">
                  ${isCamera ? `
                    <button type="button" class="noti-clip-btn" onclick="window.appAPI.openQuickClipModal('${ev.id}')">
                      <i class="ph-bold ph-play-circle"></i> ดูคลิปวิดีโอ (AI)
                    </button>
                  ` : `
                    <span class="noti-sensor-pill sev-${sevClass}">
                      <i class="ph-bold ${ev.icon || 'ph-broadcast'}"></i> ${ev.aiTag || 'เซนเซอร์'}
                    </span>
                  `}
                </div>
                <button type="button" class="noti-ack-btn" onclick="window.appAPI.dismissAlertItem('${ev.id}')" aria-label="รับทราบ" title="รับทราบ">
                  <i class="ph-bold ph-check"></i> รับทราบ
                </button>
              </div>

            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function openAlertHubModal(categoryFilter = 'all') {
    const modal = document.getElementById('alertHubModal');
    if (!modal) return;
    renderAlertHubContent(categoryFilter || 'all');
    modal.classList.add('open');
  }

  function closeAlertHubModal() {
    closeModalAnimated('alertHubModal');
  }

  function dismissAlertItem(eventId) {
    const itemEl = document.getElementById(`hub-item-${eventId}`);
    if (itemEl) {
      itemEl.style.opacity = '0';
      itemEl.style.transform = 'translateX(20px)';
      itemEl.style.transition = 'all 200ms ease';
    }
    setTimeout(() => {
      const ev = getSecurityEvents().find(e => e.id === eventId);
      if (ev) {
        if (ev.key === 'motion') state.motion.acknowledged = true;
        if (!state.acknowledgedEventIds.includes(eventId)) state.acknowledgedEventIds.push(eventId);
      }
      if (ev && !ev.key && !state.dismissedAlertIds.includes(eventId)) state.dismissedAlertIds.push(eventId);
      renderAlertHubContent(activeHubFilter);
      renderSecurity();
      renderControllerState();
      renderDeviceCards();
      showToast('รับทราบเหตุการณ์แล้ว', 'success');
    }, 200);
  }

  function handleAlertClick(eventId) {
    const events = getSecurityEvents();
    const ev = (typeof eventId === 'object' && eventId !== null) ? eventId
      : (eventId ? events.find(e => e.id === eventId) || mockAiAlerts.find(e => e.id === eventId) : null)
      || events[0] || mockAiAlerts[0];
    if (!ev) return;

    // 1. ถ้าเป็นแจ้งเตือนจากกล้อง AI หรือมีคลิปหลักฐาน -> เปิดดูคลิปเหตุการณ์
    if (ev.cameraId || ev.snapshot || (ev.aiTag && ev.aiTag.includes('AI'))) {
      openQuickClipModal(ev.id);
      return;
    }

    // 2. ถ้าเป็นแจ้งเตือนจากเซนเซอร์ประตู/หน้าต่าง/ควัน/แบตเตอรี่ -> เปิดหน้ารายละเอียดสถานะเซนเซอร์
    if (ev.deviceId && state.sensors[ev.deviceId]) {
      openSensorDetail(ev.deviceId);
      return;
    }
    if (ev.id === 'al-door' || ev.icon === 'ph-door-open') {
      openSensorDetail('frontDoor');
      return;
    }
    if (ev.id === 'al-window' || ev.icon === 'ph-browsers') {
      openSensorDetail('bedroomWindow');
      return;
    }
    if (ev.category === 'device' || ev.id === 'al-smoke') {
      openSensorDetail('frontDoor');
      showToast(`${ev.deviceTitle || 'เซนเซอร์'}: ${ev.description}`, 'alert');
      return;
    }

    // 3. Fallback
    if (ev.cameraId) {
      openQuickClipModal(ev.id);
    } else {
      openAlertHubModal();
    }
  }

  let activeQuickClipEvent = null;

  function openQuickClipModal(eventId = null) {
    const modal = document.getElementById('quickClipModal');
    if (!modal) return;
    const events = getSecurityEvents();
    const ev = (typeof eventId === 'object' && eventId !== null) ? eventId
      : (eventId ? events.find(e => e.id === eventId) || cloudMomentsData.find(m => m.id === eventId) : null)
      || events[0] || mockAiAlerts[0];
    activeQuickClipEvent = ev;
    
    const headlineEl = document.getElementById('quickClipHeadline');
    const subEl = document.getElementById('quickClipSub');
    const bboxTag = document.getElementById('clipBboxTag');
    const sevBadge = document.getElementById('clipSevBadge');
    const confBadge = document.getElementById('clipConfBadge');
    const descEl = document.getElementById('quickClipDesc');
    const osdTime = document.getElementById('clipOsdTimestamp');
    const posterEl = document.getElementById('clipPosterImg');
    const durationEl = document.getElementById('clipDurationTag');

    const evService = getEventService(ev);
    if (headlineEl) headlineEl.textContent = ev.title;
    if (subEl) subEl.textContent = evService
      ? `${ev.location} • ตรวจพบและแจ้งเตือนอัตโนมัติโดยบริการ ${evService.title} ที่คุณสมัครไว้`
      : `${ev.location} • ตรวจพบอัตโนมัติ`;
    if (posterEl) {
      const cam = ev.cameraId ? state.cameras.list.find((c) => c.id === ev.cameraId) : null;
      posterEl.src = ev.snapshot || cam?.url || 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=80';
    }
    if (bboxTag) bboxTag.textContent = `🎯 AI DETECT: ${ev.title.replace(/^[^\w\u0E00-\u0E7F]+/, '')} [${ev.aiConfidence || '98%'}]`;
    if (sevBadge) {
      sevBadge.className = `sev-badge sev-${ev.severity || 'info'}`;
      sevBadge.textContent = ev.badgeText || (ev.severity === 'critical' ? 'ฉุกเฉิน' : ev.severity === 'warning' ? 'เฝ้าระวัง' : 'ทั่วไป');
    }
    if (durationEl) durationEl.innerHTML = `<i class="ph-bold ph-timer"></i> ${ev.duration || '15 วินาที'}`;
    if (confBadge) confBadge.textContent = `ความแม่นยำ AI ${ev.aiConfidence || '98%'}`;
    if (descEl) descEl.textContent = ev.description || 'ระบบ AI Vision ตรวจพบลักษณะต้องสงสัยและบันทึกคลิปสั้น 15 วินาทีอัตโนมัติ';
    if (osdTime) {
      const now = new Date();
      osdTime.textContent = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')} ${now.toTimeString().split(' ')[0]}`;
    }

    modal.classList.add('open');
  }

  function closeQuickClipModal() {
    closeModalAnimated('quickClipModal');
  }

  // --- AI Clip Fullscreen / Theater Mode Controller ---
  let theaterPlayInterval = null;
  let theaterCurrentSeconds = 8;
  const theaterTotalDuration = 15;
  let theaterIsPlaying = false;
  let theaterZoomLevel = 1; // 1, 2, 3
  const theaterSpeeds = [0.5, 1.0, 1.5, 2.0];
  let theaterSpeedIndex = 1;

  function openClipTheaterModal(eventId = null) {
    const modal = document.getElementById('clipTheaterModal');
    if (!modal) return;

    const events = getSecurityEvents();
    const ev = (typeof eventId === 'object' && eventId !== null) ? eventId
      : (eventId ? events.find(e => e.id === eventId) || cloudMomentsData.find(m => m.id === eventId) : null)
      || activeQuickClipEvent || events[0] || mockAiAlerts[0];
    activeQuickClipEvent = ev;

    const headlineEl = document.getElementById('theaterClipHeadline');
    const subEl = document.getElementById('theaterClipSub');
    const posterEl = document.getElementById('theaterPosterImg');
    const bboxTag = document.getElementById('theaterBboxTag');
    const osdTime = document.getElementById('theaterOsdTimestamp');

    const evService = getEventService(ev);
    if (headlineEl) headlineEl.textContent = ev.title;
    if (subEl) subEl.textContent = `${ev.location} • ${evService ? evService.title : 'AI Vision Detection'}`;
    if (posterEl) {
      const cam = ev.cameraId ? state.cameras.list.find((c) => c.id === ev.cameraId) : null;
      posterEl.src = ev.snapshot || cam?.url || 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=85';
    }
    if (bboxTag) {
      bboxTag.textContent = `🎯 AI DETECT: ${ev.title.replace(/^[^\w\u0E00-\u0E7F]+/, '')} [${ev.aiConfidence || '99%'}]`;
    }
    if (osdTime) {
      const now = new Date();
      osdTime.textContent = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')} ${now.toTimeString().split(' ')[0]}`;
    }

    // Reset theater UI state
    theaterCurrentSeconds = 8;
    theaterIsPlaying = false;
    theaterZoomLevel = 1;
    updateTheaterZoomUI();
    updateTheaterPlayUI();
    updateTheaterTimelineUI();

    modal.classList.add('open');
  }

  function closeClipTheaterModal() {
    pauseTheaterPlayback();
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    closeModalAnimated('clipTheaterModal');
  }

  function updateTheaterZoomUI() {
    const viewport = document.getElementById('theaterViewport');
    const zoomText = document.getElementById('theaterZoomText');
    const zoomBtn = document.getElementById('theaterZoomToggleBtn');
    if (!viewport) return;

    viewport.classList.remove('is-zoomed-2x', 'is-zoomed-3x');
    if (theaterZoomLevel === 2) viewport.classList.add('is-zoomed-2x');
    else if (theaterZoomLevel === 3) viewport.classList.add('is-zoomed-3x');

    if (zoomText) zoomText.textContent = `${theaterZoomLevel}x`;
    if (zoomBtn) {
      if (theaterZoomLevel > 1) zoomBtn.classList.add('active');
      else zoomBtn.classList.remove('active');
    }
  }

  function toggleTheaterZoom() {
    theaterZoomLevel = theaterZoomLevel === 1 ? 2 : theaterZoomLevel === 2 ? 3 : 1;
    updateTheaterZoomUI();
    showToast(`ซูมมุมมองเหตุการณ์ AI: ${theaterZoomLevel}x`, 'info');
  }

  function updateTheaterPlayUI() {
    const playFab = document.getElementById('theaterPlayFab');
    const centerIcon = document.getElementById('theaterCenterPlayIcon');
    const bottomIcon = document.getElementById('theaterPlayBtnIcon');

    if (theaterIsPlaying) {
      if (playFab) playFab.classList.add('is-playing');
      if (centerIcon) centerIcon.className = 'ph-fill ph-pause';
      if (bottomIcon) bottomIcon.className = 'ph-fill ph-pause';
    } else {
      if (playFab) playFab.classList.remove('is-playing');
      if (centerIcon) centerIcon.className = 'ph-fill ph-play';
      if (bottomIcon) bottomIcon.className = 'ph-fill ph-play';
    }
  }

  function updateTheaterTimelineUI() {
    const currentEl = document.getElementById('theaterCurrentTime');
    const fillEl = document.getElementById('theaterTimelineFill');
    const totalEl = document.getElementById('theaterTotalTime');
    if (currentEl) currentEl.textContent = `00:${String(Math.floor(theaterCurrentSeconds)).padStart(2, '0')}`;
    if (totalEl) totalEl.textContent = `00:${String(theaterTotalDuration).padStart(2, '0')}`;
    if (fillEl) {
      const pct = Math.min(100, Math.max(0, (theaterCurrentSeconds / theaterTotalDuration) * 100));
      fillEl.style.width = `${pct}%`;
    }
  }

  function playTheaterPlayback() {
    theaterIsPlaying = true;
    updateTheaterPlayUI();
    clearInterval(theaterPlayInterval);
    const speed = theaterSpeeds[theaterSpeedIndex];
    theaterPlayInterval = setInterval(() => {
      theaterCurrentSeconds += 0.5 * speed;
      if (theaterCurrentSeconds >= theaterTotalDuration) {
        theaterCurrentSeconds = theaterTotalDuration;
        pauseTheaterPlayback();
      }
      updateTheaterTimelineUI();
    }, 500);
  }

  function pauseTheaterPlayback() {
    theaterIsPlaying = false;
    clearInterval(theaterPlayInterval);
    updateTheaterPlayUI();
  }

  function toggleTheaterPlayback() {
    if (theaterIsPlaying) {
      pauseTheaterPlayback();
    } else {
      if (theaterCurrentSeconds >= theaterTotalDuration) {
        theaterCurrentSeconds = 0;
      }
      playTheaterPlayback();
    }
  }

  function seekTheater(deltaSec) {
    theaterCurrentSeconds = Math.max(0, Math.min(theaterTotalDuration, theaterCurrentSeconds + deltaSec));
    updateTheaterTimelineUI();
  }

  function cycleTheaterSpeed() {
    theaterSpeedIndex = (theaterSpeedIndex + 1) % theaterSpeeds.length;
    const speed = theaterSpeeds[theaterSpeedIndex];
    const speedLabel = document.getElementById('theaterSpeedLabel');
    if (speedLabel) speedLabel.textContent = `${speed.toFixed(1)}x`;
    showToast(`ปรับความเร็วคลิป: ${speed.toFixed(1)}x`, 'info');
    if (theaterIsPlaying) {
      playTheaterPlayback();
    }
  }

  // Home Environment Widgets
  function getHomeWidgetValue(widgetId) {
    const values = {
      pm25: state.conditions.pm25,
      temperature: state.conditions.temp,
      humidity: state.conditions.humidity,
      energy: state.homeWidgets.available.energy?.today ?? null
    };
    return values[widgetId];
  }

  function renderHomeWidgets() {
    const container = document.getElementById('homeWidgets');
    if (!container) return;

    if (!state.hasConnectedDevices || state.homeWidgets.visible.length === 0) {
      container.innerHTML = `
        <div class="home-widget-empty" role="status">
          <i class="ph-bold ph-sliders-horizontal"></i>
          <strong>${state.hasConnectedDevices ? 'ยังไม่ได้เลือกข้อมูล' : 'ยังไม่มีข้อมูลจากเซนเซอร์'}</strong>
          <span>${state.hasConnectedDevices ? 'เลือกข้อมูลบ้านที่ต้องการดูได้ในเมนูแก้ไข' : 'เพิ่มอุปกรณ์ที่มีเซนเซอร์เพื่อเริ่มดูข้อมูลบ้าน'}</span>
          <button class="section-link" type="button" id="emptyHomeWidgetsEditBtn">${state.hasConnectedDevices ? '+ เพิ่มข้อมูล' : '+ เพิ่มอุปกรณ์'}</button>
        </div>`;
      document.getElementById('emptyHomeWidgetsEditBtn')?.addEventListener('click', () => {
        if (state.hasConnectedDevices) {
          openWidgetSettings();
        } else {
          handleAddDeviceRequest('scan');
        }
      });
      return;
    }

    const visibleList = state.homeWidgets.visible;
    const compactWidgets = visibleList.filter(id => id === 'temperature' || id === 'humidity');
    const isCompactOdd = (compactWidgets.length % 2 === 1);

    container.innerHTML = visibleList.map((widgetId) => {
      const widget = state.homeWidgets.available[widgetId];
      const value = getHomeWidgetValue(widgetId);
      if (value === null || value === undefined) return '';

      if (widgetId === 'pm25') {
        const statusText = value <= 25 ? 'คุณภาพดี' : value <= 50 ? 'ควรเฝ้าระวัง' : 'สูง';
        const statusClass = value <= 25 ? 'safe' : value <= 50 ? 'warning' : 'alert';
        return `
          <article class="home-widget-bento-wide widget-air">
            <div class="widget-air-left">
              <div class="widget-bento-squircle" aria-hidden="true"><i class="ph-bold ph-wind"></i></div>
              <div class="widget-air-info">
                <span class="widget-bento-label">PM2.5 ในบ้าน</span>
                <span class="widget-bento-status ${statusClass}"><span class="widget-status-dot"></span>${statusText}</span>
              </div>
            </div>
            <div class="widget-air-value" aria-label="PM2.5 ${value} µg/m³">
              <span class="widget-val-num">${value}</span>
              <span class="widget-val-unit">µg/m³</span>
            </div>
          </article>
        `;
      }

      if (widgetId === 'temperature') {
        const isLone = isCompactOdd && compactWidgets.length === 1;
        return `
          <article class="home-widget-bento-compact widget-temp ${isLone ? 'is-lone' : ''}">
            <div class="widget-compact-top">
              <div class="widget-bento-squircle" aria-hidden="true"><i class="ph-bold ph-thermometer"></i></div>
              <span class="widget-compact-label">อุณหภูมิ</span>
            </div>
            <div class="widget-compact-value" aria-label="อุณหภูมิ ${value} °C">
              <span class="widget-val-num">${value}</span>
              <span class="widget-val-unit">°C</span>
            </div>
          </article>
        `;
      }

      if (widgetId === 'humidity') {
        const isLone = isCompactOdd && compactWidgets.length === 1;
        return `
          <article class="home-widget-bento-compact widget-hum ${isLone ? 'is-lone' : ''}">
            <div class="widget-compact-top">
              <div class="widget-bento-squircle" aria-hidden="true"><i class="ph-bold ph-drop"></i></div>
              <span class="widget-compact-label">ความชื้น</span>
            </div>
            <div class="widget-compact-value" aria-label="ความชื้น ${value} %">
              <span class="widget-val-num">${value}</span>
              <span class="widget-val-unit">%</span>
            </div>
          </article>
        `;
      }

      if (widgetId === 'energy') {
        const e = widget;
        return `
          <article class="home-widget-bento-wide widget-energy">
            <div class="widget-energy-main">
              <div class="widget-energy-left">
                <div class="widget-bento-squircle energy-icon" aria-hidden="true"><i class="ph-bold ph-lightning"></i></div>
                <div class="widget-energy-titles">
                  <span class="widget-bento-label">การใช้พลังงานวันนี้</span>
                  <div class="energy-val-row">
                    <span class="widget-val-num">${e.today}</span>
                    <span class="widget-val-unit">kWh</span>
                    <span class="energy-trend-pill"><i class="ph-bold ph-trend-down"></i> -8%</span>
                  </div>
                </div>
              </div>
              <div class="widget-energy-meta">
                <span class="energy-meta-item">เดือนนี้ ${e.month} kWh</span>
                <span class="energy-meta-cost">≈ ฿${e.cost.toLocaleString()}</span>
              </div>
            </div>
            <button type="button" class="energy-view-all-btn" onclick="window.appAPI.openEnergyDetail()">
              <span>ตรวจสอบการใช้พลังงาน</span>
              <i class="ph-bold ph-caret-right"></i>
            </button>
          </article>
        `;
      }

      return '';
    }).join('');
  }

  function renderWidgetSettings() {
    const list = document.getElementById('widgetSettingsList');
    if (!list) return;
    list.innerHTML = Object.entries(state.homeWidgets.available).map(([id, widget]) => {
      const selected = state.homeWidgets.visible.includes(id);
      return `
        <label class="widget-setting-row">
          <span class="widget-setting-copy">
            <span class="widget-setting-title"><i class="ph-bold ${widget.icon}" aria-hidden="true"></i>${widget.label}</span>
            <span class="widget-setting-source">${widget.source} • ${widget.unit}</span>
          </span>
          <input class="widget-setting-toggle" type="checkbox" data-widget-id="${id}" ${selected ? 'checked' : ''} aria-label="แสดง${widget.label}">
        </label>`;
    }).join('');
    list.querySelectorAll('.widget-setting-toggle').forEach((input) => {
      input.addEventListener('change', () => toggleHomeWidget(input.dataset.widgetId, input.checked));
    });
  }

  // Active Camera / Multi-Cam Live Zone
  function getActiveFavoriteCameras() {
    const connectedIds = new Set(state.connectedDeviceIds);
    return (Array.isArray(state.favoriteCameras) ? state.favoriteCameras : []).filter(id => connectedIds.has(id));
  }

  function setFavoriteCameras(camIds) {
    const connectedIds = new Set(state.connectedDeviceIds);
    state.favoriteCameras = (Array.isArray(camIds) ? camIds : []).filter(id => connectedIds.has(id));
    renderControllerState();
    renderCamera();
  }

  function toggleCamMic(btn, camId) {
    if (!btn) return;
    btn.classList.toggle('is-speaking');
    const isSpeaking = btn.classList.contains('is-speaking');
    showToast(isSpeaking ? 'เปิดไมโครโฟนสนทนาสด' : 'ปิดไมโครโฟน', 'info');
  }

  // ปุ่ม Play กลางกล้อง Live — แสดงค้างไว้ตลอด (minimal overlay) กดเพื่อโหลดภาพสดใหม่แบบ cache-bust
  function setupCamPlayButtons(scope) {
    const root = scope || document;
    root.querySelectorAll('.camera-viewport').forEach((viewport) => {
      const playBtn = viewport.querySelector('.cam-play-btn');
      const img = viewport.querySelector('.camera-stream-img');
      if (!playBtn || playBtn.dataset.bound === '1') return;
      playBtn.dataset.bound = '1';
      const icon = playBtn.querySelector('i');
      playBtn.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        const src = img && img.getAttribute('src');
        if (!src || playBtn.classList.contains('is-loading')) return;
        playBtn.classList.add('is-loading');
        if (icon) icon.className = 'ph-bold ph-arrows-clockwise';
        const done = () => {
          playBtn.classList.remove('is-loading');
          if (icon) icon.className = 'ph-fill ph-play';
        };
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
        const separator = src.includes('?') ? '&' : '?';
        img.src = `${src}${separator}_live=${Date.now()}`;
      });
    });
  }

  function renderCamera() {
    const cameraCard = document.querySelector('.camera-card, .camera-card-container');
    const connectedCameras = state.cameras.list.filter((camera) => state.connectedDeviceIds.includes(camera.id));
    const sectionTitleWrap = document.getElementById('camSectionTitleWrap');

    if (!state.hasConnectedDevices || connectedCameras.length === 0) {
      if (sectionTitleWrap) {
        sectionTitleWrap.innerHTML = `
          <h3 class="section-title" id="camSectionTitle">กล้องวงจรปิด</h3>
        `;
      }
      if (cameraCard) cameraCard.innerHTML = `
        <div class="camera-card">
          <div class="camera-empty-state" role="status">
            <i class="ph-bold ph-video-camera-slash"></i>
            <strong>ยังไม่มีกล้องที่เชื่อมต่อ</strong>
            <span>เพิ่มกล้องเพื่อดูภาพตัวอย่างบนหน้าแรก</span>
            <button class="section-link" type="button" id="emptyCameraAddBtn">+ เพิ่มกล้อง</button>
          </div>
        </div>`;
      document.getElementById('emptyCameraAddBtn')?.addEventListener('click', () => handleAddDeviceRequest('scan'));
      return;
    }
    if (!cameraCard) return;

    // Check if customer favorited cameras
    const favoritedCameras = getActiveFavoriteCameras()
      .map(id => connectedCameras.find(camera => camera.id === id))
      .filter(Boolean);
    const hasFavorited = favoritedCameras.length > 0;

    const onSwitchCam = (camId) => {
      state.cameras.activeId = camId;
      state.cameraUpsellDismissed = false;
      const target = state.cameras.list.find(c => c.id === camId);
      if (document.getElementById('ctrlCamSelect')) document.getElementById('ctrlCamSelect').value = camId;
      if (document.getElementById('ctrlCamNameInput') && target) document.getElementById('ctrlCamNameInput').value = target.name;
      renderCamera();
    };

    // If customer favorited 2+ cameras -> Full-width cards stacked vertically ("กล้องใหญ่ยาวๆ ลงมาเลย")
    if (hasFavorited && favoritedCameras.length > 1) {
      if (sectionTitleWrap) {
        sectionTitleWrap.innerHTML = `
          <h3 class="section-title" id="camSectionTitle">กล้องวงจรปิด (Live)</h3>
        `;
      }

      cameraCard.innerHTML = `
        <div class="home-cam-stack" id="homeCamStack">
          ${favoritedCameras.map((cam) => {
            const cs = cam.connectionStatus || 'online';
            const isOnline = cs === 'online';
            const isOffline = cs === 'offline';
            const isLoading = cs === 'loading';
            const isError = cs === 'error';
            const shortName = cam.name.replace('TrueX Smart Camera ', '').replace('TrueX Outdoor 2 4G Solar Camera', 'กล้องโรงจอดรถ Solar');
            return `
              <div class="camera-card home-cam-stacked-card ${isOffline ? 'is-offline' : ''} ${isError ? 'has-error' : ''}" data-cam-id="${cam.id}">
                <div class="camera-viewport" onclick="if (!event.target.closest('.cam-play-btn, .cam-floating-btn, .cam-stream-cap-pill, .cam-feed-expand-btn')) window.appAPI.openCameraControl('${cam.id}')" role="region" aria-label="สตรีมกล้อง ${cam.name}">
                  <div class="cam-top-gradient-fade"></div>

                  <div class="cam-top-bar-row">
                    <div class="cam-feed-title-wrap">
                      <span class="cam-feed-name">${shortName}</span>
                    </div>
                    <div class="cam-feed-status-wrap">
                      ${isOnline ? `
                        <span class="cam-feed-live"><span class="cam-pulse-dot"></span><span>สด</span></span>
                      ` : isLoading ? `
                        <span class="cam-feed-offline"><i class="ph-bold ph-arrows-clockwise"></i> กำลังเชื่อมต่อ</span>
                      ` : `
                        <span class="cam-feed-offline">${isOffline ? 'ออฟไลน์' : 'ขัดข้อง'}</span>
                      `}
                      <button type="button" class="cam-feed-expand-btn" onclick="event.stopPropagation(); window.appAPI.openCameraControl('${cam.id}')" aria-label="ควบคุมกล้อง ${cam.name} แบบเต็มจอ">
                        <i class="ph-bold ph-corners-out"></i>
                      </button>
                    </div>
                  </div>

                  ${isOnline ? `
                    <img class="camera-stream-img" src="${cam.url}" alt="${cam.name}" />
                  ` : isLoading ? `
                    <div class="cam-offline-overlay loading" role="status" aria-label="กำลังเชื่อมต่อกล้อง">
                      <i class="ph-bold ph-arrows-clockwise"></i>
                      <strong>กำลังเชื่อมต่อ</strong>
                      <span>กำลังโหลดภาพสดจากกล้อง</span>
                    </div>
                  ` : isOffline ? `
                    <div class="cam-offline-overlay">
                      <i class="ph-bold ph-video-camera-slash"></i>
                      <strong>กล้องออฟไลน์</strong>
                      <span>ตรวจสอบการเชื่อมต่อเครือข่าย</span>
                    </div>
                  ` : `
                    <div class="cam-offline-overlay error">
                      <i class="ph-bold ph-warning-circle"></i>
                      <strong>ภาพขัดข้อง</strong>
                      <span>ลองใหม่ในภายหลัง</span>
                    </div>
                  `}

                  ${isOnline ? `<button type="button" class="cam-play-btn" data-cam-id="${cam.id}" aria-label="เล่นภาพสดจากกล้อง ${cam.name}"><span class="cam-play-btn-circle"><i class="ph-fill ph-play"></i></span></button>` : ''}
                  <div class="cam-bottom-gradient-fade"></div>
                  <div class="cam-feed-bottom-row">
                    <div class="cam-feed-osd">
                      <span class="cam-feed-wifi"><i class="ph-bold ph-wifi-high"></i></span>
                      <span class="cam-feed-time">2026-08-20 10:45:12</span>
                    </div>
                  </div>
                </div>
                ${renderCamServiceStrip(cam.id)}
              </div>
            `;
          }).join('')}
        </div>
      `;
      renderHomeCameraUpsell();
      setupCamPlayButtons(cameraCard);
      return;
    }

    // Single Camera Mode: Either Exactly 1 Favorited Camera OR Zero-Favorite Fallback
    const isSingleFavorite = hasFavorited && favoritedCameras.length === 1;
    const activeCam = isSingleFavorite
      ? favoritedCameras[0]
      : (connectedCameras.find(c => c.id === state.cameras.activeId) || connectedCameras[0]);
    const isOnline = (activeCam.connectionStatus || 'online') === 'online';
    const isLoading = (activeCam.connectionStatus || 'online') === 'loading';
    const isError = (activeCam.connectionStatus || 'online') === 'error';
    const activeShortName = activeCam.name.replace('TrueX Smart Camera ', '').replace('TrueX Outdoor 2 4G Solar Camera', 'กล้องโรงจอดรถ Solar');

    // Customer Segment: Zero-Favorite Group with Multiple Connected Cameras
    // -> Replaces the header "กล้องวงจรปิด (Live)" with an intuitive header dropdown trigger
    const showHeaderDropdown = !hasFavorited && connectedCameras.length > 1;

    if (sectionTitleWrap) {
      if (showHeaderDropdown) {
        sectionTitleWrap.innerHTML = `
          <div class="cam-header-dropdown-wrap" id="camHeaderDropdownWrap">
            <button type="button" class="cam-header-dropdown-btn" id="camHeaderTriggerBtn" aria-haspopup="listbox" aria-expanded="false" aria-label="สลับกล้อง">
              <span class="cam-header-title" id="camHeaderTitle">${activeShortName}</span>
              <i class="ph-bold ph-caret-down cam-header-caret" id="camHeaderCaret"></i>
            </button>
            <div class="cam-header-dropdown-menu" id="camHeaderDropdown" hidden></div>
          </div>
        `;
      } else {
        sectionTitleWrap.innerHTML = `
          <h3 class="section-title" id="camSectionTitle">${activeShortName}</h3>
        `;
      }
    }

    // Camera card for single camera view:
    // Inside camera viewport: 100% clean and unobstructed, NO dropdown button or bulky selectors inside!
    cameraCard.innerHTML = `
      <div class="camera-card">
        <div class="camera-viewport" id="appCamViewport" onclick="if (!event.target.closest('.cam-play-btn, .cam-floating-btn, .cam-stream-cap-pill, .cam-feed-expand-btn')) window.appAPI.openCameraControl('${activeCam.id}')" role="region" aria-label="สตรีมกล้องวงจรปิด">
          <div class="cam-top-gradient-fade"></div>
          <div class="cam-top-bar-row">
            <div class="cam-feed-title-wrap">
              <span class="cam-feed-name">${activeCam.room || activeShortName}</span>
            </div>
            <div class="cam-stream-cap-pill" id="camStreamCapPill" role="region" aria-label="บริการ TrueX AI" hidden></div>
            <div class="cam-feed-status-wrap">
              ${isOnline ? `<span class="cam-feed-live" id="camTopLiveBadge"><span class="cam-pulse-dot"></span><span>สด</span></span>` : isLoading ? `<span class="cam-feed-offline"><i class="ph-bold ph-arrows-clockwise"></i> กำลังเชื่อมต่อ</span>` : `<span class="cam-feed-offline">${activeCam.connectionStatus === 'offline' ? 'ออฟไลน์' : 'ขัดข้อง'}</span>`}
              <button type="button" class="cam-feed-expand-btn" onclick="event.stopPropagation(); window.appAPI.openCameraControl('${activeCam.id}')" aria-label="ควบคุมกล้องแบบเต็มจอ">
                <i class="ph-bold ph-corners-out"></i>
              </button>
            </div>
          </div>
          ${isOnline ? `<img id="appCamImg" class="camera-stream-img" src="${activeCam.url}" alt="${activeCam.name}" />` : isLoading ? `
            <div class="cam-offline-overlay loading" role="status" aria-label="กำลังเชื่อมต่อกล้อง">
              <i class="ph-bold ph-arrows-clockwise"></i>
              <strong>กำลังเชื่อมต่อ</strong>
              <span>กำลังโหลดภาพสดจากกล้อง</span>
            </div>
          ` : isError ? `
            <div class="cam-offline-overlay error">
              <i class="ph-bold ph-warning-circle"></i>
              <strong>ภาพขัดข้อง</strong>
              <span>ลองใหม่ในภายหลัง</span>
            </div>
          ` : `
            <div class="cam-offline-overlay">
              <i class="ph-bold ph-video-camera-slash"></i>
              <strong>กล้องออฟไลน์</strong>
              <span>ตรวจสอบการเชื่อมต่อเครือข่าย</span>
            </div>
          `}
          ${isOnline ? `<button type="button" class="cam-play-btn" data-cam-id="${activeCam.id}" aria-label="เล่นภาพสดจากกล้อง ${activeCam.name}"><span class="cam-play-btn-circle"><i class="ph-fill ph-play"></i></span></button>` : ''}
          <div class="cam-bottom-gradient-fade"></div>
          <div class="cam-feed-bottom-row">
            <div class="cam-feed-osd">
              <span class="cam-feed-wifi"><i class="ph-bold ph-wifi-high"></i></span>
              <span class="cam-feed-time" id="appCamTimestamp">2026-08-20 10:45:12</span>
            </div>
          </div>
        </div>
        ${renderCamServiceStrip(activeCam.id)}
      </div>`;

    setupCamPlayButtons(cameraCard);

    const imgEl = document.getElementById('appCamImg');

    if (imgEl) {
      const camStatus = activeCam.connectionStatus || 'online';
      if (camStatus === 'offline') {
        imgEl.removeAttribute('src');
        imgEl.style.display = 'none';
        let offlineOverlay = cameraCard.querySelector('.cam-offline-overlay');
        if (!offlineOverlay) {
          offlineOverlay = document.createElement('div');
          offlineOverlay.className = 'cam-offline-overlay';
          offlineOverlay.innerHTML = '<i class="ph-bold ph-video-camera-slash"></i><strong>กล้องออฟไลน์</strong><span>ตรวจสอบการเชื่อมต่อเครือข่าย</span>';
          cameraCard.querySelector('.camera-viewport')?.appendChild(offlineOverlay);
        }
      } else if (camStatus === 'error') {
        imgEl.removeAttribute('src');
        imgEl.style.display = 'none';
        let offlineOverlay = cameraCard.querySelector('.cam-offline-overlay');
        if (!offlineOverlay) {
          offlineOverlay = document.createElement('div');
          offlineOverlay.className = 'cam-offline-overlay error';
          offlineOverlay.innerHTML = '<i class="ph-bold ph-warning-circle"></i><strong>ภาพขัดข้อง</strong><span>ลองใหม่ในภายหลัง</span>';
          cameraCard.querySelector('.camera-viewport')?.appendChild(offlineOverlay);
        }
      } else {
        imgEl.style.display = '';
        const existingOverlay = cameraCard.querySelector('.cam-offline-overlay');
        if (existingOverlay) existingOverlay.remove();
        imgEl.src = activeCam.url;
        imgEl.onerror = function() {
          imgEl.style.display = 'none';
          let errOverlay = cameraCard.querySelector('.cam-offline-overlay');
          if (!errOverlay) {
            errOverlay = document.createElement('div');
            errOverlay.className = 'cam-offline-overlay error';
            errOverlay.innerHTML = '<i class="ph-bold ph-warning-circle"></i><strong>ไม่สามารถโหลดภาพได้</strong><span>ตรวจสอบการเชื่อมต่ออินเทอร์เน็ต</span>';
            cameraCard.querySelector('.camera-viewport')?.appendChild(errOverlay);
          }
        };
      }
    }

    // Header Dropdown Camera Selector (Zero-Favorite Customer Segment)
    if (showHeaderDropdown) {
      const headerTrigger = document.getElementById('camHeaderTriggerBtn');
      const headerDropdown = document.getElementById('camHeaderDropdown');

      if (headerTrigger && headerDropdown) {
        headerDropdown.innerHTML = `
          <div class="cam-compact-dropdown-header">
            <span>เลือกกล้องวงจรปิด</span>
            <span class="cam-compact-count">${connectedCameras.length} ตัว</span>
          </div>
          <div class="cam-compact-dropdown-list">
            ${connectedCameras.map(c => {
              const short = c.name.replace('TrueX Smart Camera ', '').replace('TrueX Outdoor 2 4G Solar Camera', 'กล้องโรงจอดรถ Solar');
              const isActive = c.id === activeCam.id;
              const isCamOffline = (c.connectionStatus || 'online') === 'offline';
              return `
                <button type="button" class="cam-compact-item ${isActive ? 'active' : ''} ${isCamOffline ? 'is-offline' : ''}" data-cam-id="${c.id}" role="option" aria-selected="${isActive}">
                  <div class="cam-compact-item-main">
                    <div class="cam-compact-item-icon-wrap">
                      <i class="ph-bold ${isCamOffline ? 'ph-video-camera-slash' : 'ph-video-camera'}"></i>
                    </div>
                    <div class="cam-compact-item-info">
                      <span class="cam-compact-item-name">${short}</span>
                      <span class="cam-compact-item-meta">${c.room} ${isCamOffline ? '• ออฟไลน์' : '• สตรีมสด'}</span>
                    </div>
                  </div>
                  ${isActive ? '<i class="ph-bold ph-check cam-item-check-icon"></i>' : ''}
                </button>
              `;
            }).join('')}
          </div>
        `;

        headerTrigger.onclick = (e) => {
          e.stopPropagation();
          const willOpen = headerDropdown.hidden;
          headerDropdown.hidden = !willOpen;
          headerTrigger.classList.toggle('is-open', willOpen);
          headerTrigger.setAttribute('aria-expanded', String(willOpen));
        };

        headerDropdown.querySelectorAll('.cam-compact-item').forEach(item => {
          item.onclick = (e) => {
            e.stopPropagation();
            headerDropdown.hidden = true;
            headerTrigger.classList.remove('is-open');
            headerTrigger.setAttribute('aria-expanded', 'false');
            const targetCamId = item.getAttribute('data-cam-id');
            onSwitchCam(targetCamId);
          };
        });

        // Close dropdown when clicking anywhere outside
        if (!window._onCamHeaderOutsideClickBound) {
          window._onCamHeaderOutsideClickBound = true;
          document.addEventListener('click', (e) => {
            if (!e.target.closest('#camHeaderDropdownWrap')) {
              const dd = document.getElementById('camHeaderDropdown');
              const btn = document.getElementById('camHeaderTriggerBtn');
              if (dd && !dd.hidden) {
                dd.hidden = true;
                btn?.classList.remove('is-open');
                btn?.setAttribute('aria-expanded', 'false');
              }
            }
          });
        }
      }
    }

    renderHomeCameraUpsell();
  }

  // Helper: Render Digital Service Badges for Camera Cards (Marketing Capability Indicator)
  function renderCameraServicePills(cam, viewMode = 'grid') {
    if (viewMode === 'grid') return ''; // Grid view renders chips outside the card to preserve frosted glass height & artwork visibility
    const services = cam.supportedServices || [];
    if (services.length === 0) {
      if (viewMode === 'list') {
        return `<div class="dev-card-svc-row"><span class="dev-svc-pill svc-basic"><i class="ph-bold ph-video-camera"></i> บันทึกทั่วไป (ไม่มี AI)</span></div>`;
      }
      return '';
    }

    const pills = services.map(svcId => {
      if (svcId === 'ai-security') {
        const text = viewMode === 'list-no-img' ? 'Security' : 'AI Security Care';
        return `<span class="dev-svc-pill svc-sec" title="รองรับบริการ AI Security Care"><i class="ph-bold ph-shield-check"></i> <span>${text}</span></span>`;
      }
      if (svcId === 'ai-pet') {
        const text = viewMode === 'list-no-img' ? 'Pet Care' : 'AI Pet Care';
        return `<span class="dev-svc-pill svc-pet" title="รองรับบริการ AI Pet Care"><i class="ph-bold ph-paw-print"></i> <span>${text}</span></span>`;
      }
      return '';
    }).filter(Boolean).join('');

    if (viewMode === 'list') {
      return `<div class="dev-card-svc-row">${pills}</div>`;
    }
    return `<div class="dev-card-svc-group ${viewMode === 'list-no-img' ? 'inline' : ''}">${pills}</div>`;
  }

  // Helper: Render Service Chips OUTSIDE the card for Grid Mode (Single row, preserves 1:1 image & prevents frosted glass bloating)
  function renderCameraOutsidePills(cam) {
    const services = cam.supportedServices || [];
    if (services.length === 0) return '';
    const pills = services.map(svcId => {
      if (svcId === 'ai-security') {
        return `<span class="dev-svc-pill svc-sec" title="รองรับบริการ AI Security Care"><i class="ph-bold ph-shield-check"></i> <span>Security</span></span>`;
      }
      if (svcId === 'ai-pet') {
        return `<span class="dev-svc-pill svc-pet" title="รองรับบริการ AI Pet Care"><i class="ph-bold ph-paw-print"></i> <span>Pet Care</span></span>`;
      }
      if (svcId === 'ai-elderly') {
        return `<span class="dev-svc-pill svc-elderly" title="รองรับบริการ AI Elderly Care"><i class="ph-bold ph-heartbeat"></i> <span>Elderly</span></span>`;
      }
      return '';
    }).filter(Boolean).join('');

    return `<div class="dev-card-svc-outside">${pills}</div>`;
  }

  function getActiveFavoriteList() {
    const connectedIds = new Set(state.connectedDeviceIds);
    const isCamera = (id) => state.cameras.list.some(c => c.id === id);
    const sanitize = (ids) => ids.filter(id => connectedIds.has(id) && !isCamera(id));
    const connectedFallback = [
      ...Object.values(state.lights),
      ...Object.values(state.sensors),
      ...Object.values(state.remotes)
    ].filter(device => connectedIds.has(device.id)).map(device => device.id);
    if (state.favoriteCustomList && Array.isArray(state.favoriteCustomList) && state.favoriteCustomList.length > 0) {
      const sanitized = sanitize(state.favoriteCustomList);
      if (sanitized.length > 0) return sanitized;
    }
    const presets = {
      '1': ['livingAc'],
      '3': ['livingAc', 'hallway', 'livingRoom'],
      '5': ['livingAc', 'hallway', 'livingRoom', 'frontDoor', 'bedroomWindow'],
      '10': ['livingAc', 'hallway', 'livingRoom', 'frontDoor', 'bedroomWindow', 'speaker', 'smokeDetect']
    };
    const preset = sanitize(presets[state.favoritePreset] || presets['5']);
    return preset.length > 0 ? preset : sanitize(connectedFallback);
  }

  let favDragState = null;

  function createGhostFrame(isWide) {
    const ghost = document.createElement('div');
    ghost.className = 'fav-ghost-frame' + (isWide ? ' is-wide' : '');
    ghost.id = 'favGhostFrame';
    ghost.innerHTML = `
      <i class="ph-bold ph-corners-out ghost-frame-icon"></i>
      <span class="ghost-frame-label">วางอุปกรณ์ตรงนี้</span>
      <span class="ghost-frame-sub">ปล่อยเพื่อย้ายมาตำแหน่งนี้</span>
    `;
    return ghost;
  }

  // --- FAVORITES REORDER: unified Pointer Events drag (mouse / touch / pen) ---
  // Replaces the old HTML5 DnD + raw touch handlers. This code never writes inline styles
  // (no display:none), so a missed cleanup can leave a stray ghost frame but can never
  // make a device card disappear.

  function favPointerThreshold(e) {
    return e.pointerType === 'touch' ? 8 : 5;
  }

  // --- Edge auto-scroll while dragging a grid taller than the scrollport ---
  const FAV_SCROLL_BAND = 64;         // px from the scrollport edge where scrolling starts
  const FAV_SCROLL_MAX_SPEED = 800;   // px per second at the very edge
  const FAV_SCROLL_FRAME_MAX = 0.032; // clamp dt so high-refresh screens don't scroll faster

  // Nearest scrollable ancestor of the grid, so this keeps working in any host layout.
  function favScrollContainer(el) {
    let node = el ? el.parentElement : null;
    while (node && node !== document.body && node !== document.documentElement) {
      const overflowY = getComputedStyle(node).overflowY;
      if ((overflowY === 'auto' || overflowY === 'scroll') && node.scrollHeight > node.clientHeight + 1) return node;
      node = node.parentElement;
    }
    return document.scrollingElement || document.documentElement;
  }

  // Signed scroll speed (px/s) for a pointer at y. Anything outside the scrollport counts
  // as "past the edge" and scrolls at full speed.
  function favEdgeScrollSpeed(y, top, bottom) {
    const above = (top + FAV_SCROLL_BAND) - y;
    const below = y - (bottom - FAV_SCROLL_BAND);
    const raw = Math.max(above, below) / FAV_SCROLL_BAND;
    if (raw <= 0) return 0;
    const t = Math.min(raw, 1);
    return (above > below ? -1 : 1) * FAV_SCROLL_MAX_SPEED * t * t;
  }

  // Bounds the auto-scroll may travel: the whole grid stays reachable, but the view never
  // drifts off into the blurred sections around it. Measured on the post-drop layout (the
  // dragged card's own slot is ignored, its ghost stands in), so a grid that already fits
  // the scrollport reports nothing to do and the drag behaves exactly as before.
  function favDragScrollRange(st) {
    const scroller = st.scroller;
    const rect = st._scrollRect;
    if (!scroller || !rect || rect.height <= 0) return null;
    const grid = document.getElementById('appFavoriteGrid');
    if (!grid) return null;
    const others = Array.from(grid.children).filter(el => el !== st.card);
    if (!others.length) return null;
    const gridRect = grid.getBoundingClientRect();
    const gridTop = gridRect.top - rect.top + scroller.scrollTop;
    let contentBottom = gridRect.top;
    others.forEach((el) => {
      const bottom = el.getBoundingClientRect().bottom;
      if (bottom > contentBottom) contentBottom = bottom;
    });
    const gridBottom = contentBottom - rect.top + scroller.scrollTop;
    // The pinned reorder head sits over the top of the scrollport, so the first row has to
    // clear it instead of hiding underneath it.
    const head = document.querySelector('.home-favorites-section .section-head');
    const headH = head ? head.getBoundingClientRect().height : 0;
    const min = gridTop - headH - 8;
    const max = gridBottom - rect.height;
    if (max <= min) return null;
    return { scroller, rect, min, max };
  }

  // The drag loop: owns all geometry while a drag is live (edge scrolling + ghost position).
  // One frame costs a couple of comparisons when the pointer is far from the edges.
  function favDragFrame(now) {
    const st = favDragState;
    if (!st || !st.active) return;
    st._loop = requestAnimationFrame(favDragFrame);
    const dt = Math.min(Math.max(now - st._lastFrame, 0) / 1000, FAV_SCROLL_FRAME_MAX);
    st._lastFrame = now;

    const prevScrollTop = st._scrollTop;
    let scrolled = false;
    if (st.scroller) {
      if (!st._scrollRect || st.viewH !== window.innerHeight) {
        st._scrollRect = st.scroller.getBoundingClientRect();
        st.viewH = window.innerHeight;
      }
      const rect = st._scrollRect;
      const speed = favEdgeScrollSpeed(st.lastY, rect.top, rect.bottom);
      if (speed) {
        st._acc += speed * dt;
        const step = Math.trunc(st._acc);
        if (step) {
          const range = favDragScrollRange(st);
          if (range) {
            st._acc -= step;
            const before = range.scroller.scrollTop;
            const next = Math.min(Math.max(before + step, range.min), range.max);
            if (next !== before) {
              range.scroller.scrollTop = next;
              scrolled = true;
            }
          } else {
            st._acc = 0;
          }
        }
      } else {
        st._acc = 0;
      }
    }

    const scrollTop = st.scroller ? st.scroller.scrollTop : 0;
    st._scrollTop = scrollTop;
    // Reposition when we scrolled, when the pointer moved, or when something else moved the
    // container (mouse wheel) under a stationary pointer.
    if (scrolled || st.pendingPos || scrollTop !== prevScrollTop) {
      st.pendingPos = false;
      positionFavGhost();
    }
  }

  // Single guaranteed cleanup path. Idempotent and safe to call at any time.
  function abortFavDrag() {
    const st = favDragState;
    favDragState = null;
    if (!st) return;
    if (st._loop) cancelAnimationFrame(st._loop);
    st._acc = 0;
    st.origin.removeEventListener('pointermove', onFavPointerMove);
    st.origin.removeEventListener('pointerup', onFavPointerUp);
    st.origin.removeEventListener('pointercancel', onFavPointerCancel);
    st.origin.removeEventListener('lostpointercapture', onFavPointerCancel);
    try {
      if (st.origin.hasPointerCapture && st.origin.hasPointerCapture(st.pointerId)) {
        st.origin.releasePointerCapture(st.pointerId);
      }
    } catch (err) {}
    st.ghost?.remove();
    // Defensive sweep: clears the class and any legacy stuck-hide left by the old drag path.
    document.querySelectorAll('#appFavoriteGrid [data-device-id]').forEach((card) => {
      card.classList.remove('is-dragging');
      card.style.display = '';
    });
    if (st.devId) {
      if (state.favoriteRightAlign && state.favoriteRightAlign[st.devId]) {
        st.card?.classList.add('fav-align-right');
      } else if (state.favoriteNewRows && state.favoriteNewRows[st.devId]) {
        st.card?.classList.add('fav-new-row');
      }
    }
  }

  // Only runs once the pointer has moved past the threshold: a tap stays a tap.
  function beginFavDrag() {
    const st = favDragState;
    const grid = document.getElementById('appFavoriteGrid');
    if (!st || !grid) return;
    st.active = true;
    st.card.classList.add('is-dragging');
    const wasRight = st.card.classList.contains('fav-align-right');
    const wasNewRow = st.card.classList.contains('fav-new-row');
    st.pendingRight = wasRight;
    st.pendingNewRow = wasNewRow;
    st.ghost = createGhostFrame(st.isWide);
    if (wasRight) {
      st.ghost.classList.add('is-right');
      st.card.classList.remove('fav-align-right');
    } else if (wasNewRow) {
      st.ghost.classList.add('is-new-row');
      st.card.classList.remove('fav-new-row');
    }
    grid.insertBefore(st.ghost, st.card); // start at the source slot: no visual jump
    // Edge auto-scroll: resolve the scroller once, then let the drag loop drive it.
    st.scroller = favScrollContainer(grid);
    st._scrollRect = st.scroller ? st.scroller.getBoundingClientRect() : null;
    st.viewH = window.innerHeight;
    st._scrollTop = st.scroller ? st.scroller.scrollTop : 0;
    st._acc = 0;
    st._lastFrame = performance.now();
    st._loop = requestAnimationFrame(favDragFrame);
  }

  // --- FAVORITES REORDER: FLIP Animation Helpers ---
  function getFavoriteCardPositions(grid, scroller) {
    if (!grid) return null;
    const sTop = scroller ? scroller.scrollTop : 0;
    const sLeft = scroller ? scroller.scrollLeft : 0;
    const map = new Map();
    grid.querySelectorAll('[data-device-id]').forEach(el => {
      const r = el.getBoundingClientRect();
      map.set(el.dataset.deviceId, {
        left: r.left + sLeft,
        top: r.top + sTop
      });
    });
    return map;
  }

  function animateFavoriteGridReorder(grid, prevPositions, scroller) {
    if (!grid || !prevPositions || prevPositions.size === 0) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const sTop = scroller ? scroller.scrollTop : 0;
    const sLeft = scroller ? scroller.scrollLeft : 0;

    grid.querySelectorAll('[data-device-id]').forEach(el => {
      const devId = el.dataset.deviceId;
      const prev = prevPositions.get(devId);
      if (!prev) return;
      const r = el.getBoundingClientRect();
      const currLeft = r.left + sLeft;
      const currTop = r.top + sTop;
      const dx = prev.left - currLeft;
      const dy = prev.top - currTop;
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        el.style.zIndex = '3';
        const anim = el.animate([
          {
            transform: `translate(${dx}px, ${dy}px)`,
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)'
          },
          {
            transform: 'translate(0, 0)',
            boxShadow: ''
          }
        ], {
          duration: 260,
          easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
          fill: 'none'
        });
        anim.onfinish = () => {
          if (el.style.zIndex === '3') el.style.zIndex = '';
        };
      }
    });
  }

  function animateGridReflow(grid, mutateFn, excludeCard) {
    if (!grid) {
      mutateFn();
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      mutateFn();
      return;
    }
    const cards = Array.from(grid.children).filter(el => el !== excludeCard && el.dataset && el.dataset.deviceId);
    const prevRects = new Map();
    cards.forEach(card => {
      prevRects.set(card, card.getBoundingClientRect());
    });

    mutateFn();

    cards.forEach(card => {
      const prevRect = prevRects.get(card);
      if (!prevRect) return;
      const newRect = card.getBoundingClientRect();
      const dx = prevRect.left - newRect.left;
      const dy = prevRect.top - newRect.top;
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        card.animate([
          { transform: `translate(${dx}px, ${dy}px)` },
          { transform: 'translate(0, 0)' }
        ], {
          duration: 220,
          easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
          fill: 'none'
        });
      }
    });
  }

  function moveGhostBefore(st, grid, card, isNewRow = false, isRight = false) {
    if (card.previousElementSibling !== st.ghost || st.pendingNewRow !== isNewRow || st.pendingRight !== isRight) {
      animateGridReflow(grid, () => {
        grid.insertBefore(st.ghost, card);
        st.pendingNewRow = isNewRow;
        st.pendingRight = isRight;
        st.ghost.classList.toggle('is-new-row', isNewRow);
        st.ghost.classList.toggle('is-right', isRight);
      }, st.card);
      st._lastGhostMoveTime = performance.now();
    }
  }

  function moveGhostAfter(st, grid, card, isNewRow = false, isRight = false) {
    if (card.nextElementSibling !== st.ghost || st.pendingNewRow !== isNewRow || st.pendingRight !== isRight) {
      animateGridReflow(grid, () => {
        grid.insertBefore(st.ghost, card.nextSibling);
        st.pendingNewRow = isNewRow;
        st.pendingRight = isRight;
        st.ghost.classList.toggle('is-new-row', isNewRow);
        st.ghost.classList.toggle('is-right', isRight);
      }, st.card);
      st._lastGhostMoveTime = performance.now();
    }
  }

  function positionFavGhost() {
    const st = favDragState;
    if (!st || !st.active || !st.ghost) return;

    // Cooldown debounce: prevent high-frequency rapid jitter/flicker
    const now = performance.now();
    if (st._lastGhostMoveTime && (now - st._lastGhostMoveTime) < 110) return;

    const grid = document.getElementById('appFavoriteGrid');
    if (!grid) return;

    const x = st.lastX;
    const y = st.lastY;

    // RULE 1: If the pointer is inside the Ghost Frame, HOLD POSITION!
    const ghostRect = st.ghost.getBoundingClientRect();
    if (
      ghostRect.width > 0 &&
      x >= ghostRect.left - 4 &&
      x <= ghostRect.right + 4 &&
      y >= ghostRect.top - 4 &&
      y <= ghostRect.bottom + 4
    ) {
      return;
    }

    const gridRect = grid.getBoundingClientRect();
    const midX = gridRect.left + (gridRect.width / 2);
    const isCol2 = (x >= midX);

    const cards = Array.from(grid.children).filter(el => el !== st.ghost && el !== st.card);
    if (!cards.length) {
      // The dragged card is the only 1-column card! Can be placed left or right.
      if (!st.isWide) {
        if (isCol2 !== !!st.pendingRight) {
          animateGridReflow(grid, () => {
            st.pendingRight = isCol2;
            st.pendingNewRow = false;
            st.ghost.classList.toggle('is-right', isCol2);
            st.ghost.classList.remove('is-new-row');
          }, st.card);
          st._lastGhostMoveTime = performance.now();
        }
      }
      return;
    }

    const el = document.elementFromPoint(x, y);
    if (el && st.card.contains(el)) return; // hovering the dragged card: hold position

    // Group cards into rows by layout offset
    const rows = [];
    cards.forEach((card) => {
      const top = gridRect.top + card.offsetTop;
      const bottom = top + card.offsetHeight;
      const left = gridRect.left + card.offsetLeft;
      const right = left + card.offsetWidth;
      const isWide = card.classList.contains('device-card-wide') || card.classList.contains('device-card-media-bar') || card.dataset.deviceId === 'speaker';
      const isCardRight = card.classList.contains('fav-align-right');
      const row = rows.find(r => Math.abs(r.top - top) < 6);
      const entry = { card, left, right, top, bottom, isWide, isCardRight };
      if (row) {
        row.cards.push(entry);
        row.bottom = Math.max(row.bottom, bottom);
      } else {
        rows.push({ top, bottom, cards: [entry] });
      }
    });
    rows.sort((a, b) => a.top - b.top);

    // Below every row: park at the end
    if (y > rows[rows.length - 1].bottom + 8) {
      const lastRow = rows[rows.length - 1];
      const isLastRowSingle = (lastRow.cards.length === 1 && !lastRow.cards[0].isWide);
      if (isLastRowSingle) {
        const lastCard = lastRow.cards[0];
        if (lastCard.isCardRight) {
          // Last card is in Col 2 (Col 1 is empty).
          if (!isCol2) {
            // Aiming beside it in Col 1 -> pair up!
            moveGhostBefore(st, grid, lastCard.card, false, false);
          } else {
            // Aiming below in Col 2 -> start new row on right!
            moveGhostAfter(st, grid, lastCard.card, false, true);
          }
        } else {
          // Last card is in Col 1.
          if (isCol2) {
            // Aiming beside it in Col 2 -> pair up!
            moveGhostAfter(st, grid, lastCard.card, false, false);
          } else {
            // Aiming below in Col 1 -> new row on left!
            moveGhostAfter(st, grid, lastCard.card, true, false);
          }
        }
      } else {
        // Last row is full (2 columns or wide card)
        // Dropping into a new row: can be Column 1 OR Column 2!
        const needRight = !st.isWide && isCol2;
        if (grid.lastElementChild !== st.ghost || st.pendingRight !== needRight || st.pendingNewRow !== false) {
          animateGridReflow(grid, () => {
            grid.appendChild(st.ghost);
            st.pendingNewRow = false;
            st.pendingRight = needRight;
            st.ghost.classList.toggle('is-new-row', false);
            st.ghost.classList.toggle('is-right', needRight);
          }, st.card);
          st._lastGhostMoveTime = performance.now();
        }
      }
      return;
    }

    // Find the row closest to pointer Y
    let row = rows.find(r => y >= r.top - 6 && y <= r.bottom + 6);
    if (!row) {
      row = rows.reduce((best, r) => {
        const dist = y < r.top ? r.top - y : y - r.bottom;
        const bestDist = best ? (y < best.top ? best.top - y : y - best.bottom) : Infinity;
        return dist < bestDist ? r : best;
      }, null);
    }
    if (!row || !row.cards.length) return;

    // Case 1: Wide Card (2-column full row)
    if (row.cards[0].isWide) {
      const wideCard = row.cards[0].card;
      if (y < (row.top + row.bottom) / 2) {
        moveGhostBefore(st, grid, wideCard, false, false);
      } else {
        moveGhostAfter(st, grid, wideCard, false, false);
      }
      return;
    }

    // Case 2: Row has Two 1-column cards
    if (row.cards.length >= 2) {
      row.cards.sort((a, b) => a.left - b.left);
      const c1 = row.cards[0].card;
      if (!isCol2) {
        moveGhostBefore(st, grid, c1, false, false);
      } else {
        moveGhostAfter(st, grid, c1, false, false);
      }
      return;
    }

    // Case 3: Row has a SINGLE 1-column card (alone in row)
    const singleCard = row.cards[0].card;
    const isSingleRight = row.cards[0].isCardRight;
    if (isSingleRight) {
      // Single card is already in Column 2 (left is empty)
      if (!isCol2) {
        // Aiming in Column 1 -> PAIR UP beside singleCard!
        moveGhostBefore(st, grid, singleCard, false, false);
      } else {
        // Aiming in Column 2 (vertically aligned with singleCard)
        const midY = row.top + (row.bottom - row.top) * 0.45;
        if (y < midY) {
          moveGhostBefore(st, grid, singleCard, false, true);
        } else {
          moveGhostAfter(st, grid, singleCard, false, true);
        }
      }
    } else {
      // Single card is in Column 1 (right is empty)
      if (isCol2) {
        // Aiming beside the single card in Column 2 -> PAIR UP!
        moveGhostAfter(st, grid, singleCard, false, false);
      } else {
        // Aiming in Column 1 (vertically aligned with singleCard)
        const midY = row.top + (row.bottom - row.top) * 0.45;
        if (y < midY) {
          // Upper half: place before singleCard
          moveGhostBefore(st, grid, singleCard, false, false);
        } else {
          // Lower half: START A NEW ROW BELOW singleCard!
          moveGhostAfter(st, grid, singleCard, true, false);
        }
      }
    }
  }

  function onFavPointerMove(e) {
    const st = favDragState;
    if (!st || e.pointerId !== st.pointerId) return;
    st.lastX = e.clientX;
    st.lastY = e.clientY;

    if (!st.active) {
      const dx = e.clientX - st.startX;
      const dy = e.clientY - st.startY;
      if (Math.sqrt(dx * dx + dy * dy) < favPointerThreshold(e)) return;
      beginFavDrag();
      if (!st.active) return;
    }

    if (e.pointerType === 'touch') e.preventDefault();
    // The drag loop does the repositioning, so pointermove only records the intent.
    st.pendingPos = true;
  }

  // Released: commit the drop. A tap or a below-threshold gesture commits nothing.
  function onFavPointerUp(e) {
    const st = favDragState;
    if (!st || e.pointerId !== st.pointerId) return;

    let targetIdx = -1;
    let dropTop = null;
    let isNewRow = null;
    let isRight = null;
    if (st.active && st.ghost) {
      const grid = document.getElementById('appFavoriteGrid');
      if (grid) {
        const others = Array.from(grid.children).filter(el => el !== st.card);
        targetIdx = others.indexOf(st.ghost);
      }
      isNewRow = !!st.pendingNewRow;
      isRight = !!st.pendingRight;
      const ghostRect = st.ghost.getBoundingClientRect();
      const view = document.querySelector('.app-scroll-body');
      const viewRect = view ? view.getBoundingClientRect() : null;
      if (!viewRect || (ghostRect.top < viewRect.bottom && ghostRect.bottom > viewRect.top)) {
        dropTop = ghostRect.top;
      }
    }
    const devId = st.devId;
    abortFavDrag();
    if (targetIdx === -1) return; // tap: no state change, no re-render
    commitFavoriteMove(devId, targetIdx, dropTop, false, isNewRow, isRight);
  }

  // Browser-initiated cancel (or a captured pointer going away): clean up, never commit.
  function onFavPointerCancel(e) {
    const st = favDragState;
    if (!st || e.pointerId !== st.pointerId) return;
    abortFavDrag();
  }

  function commitFavoriteMove(devId, targetIdx, anchorTop, shouldAnimate = false, isNewRow = null, isRight = null) {
    const list = getActiveFavoriteList();
    const fromIdx = list.indexOf(devId);
    if (fromIdx === -1 || targetIdx < 0) return;
    const updated = [...list];
    const [moved] = updated.splice(fromIdx, 1);
    updated.splice(Math.min(targetIdx, updated.length), 0, moved);
    state.favoriteCustomList = updated;

    state.favoriteNewRows = state.favoriteNewRows || {};
    state.favoriteRightAlign = state.favoriteRightAlign || {};

    if (isRight !== null) {
      if (isRight) {
        state.favoriteRightAlign[devId] = true;
        delete state.favoriteNewRows[devId];
      } else {
        delete state.favoriteRightAlign[devId];
      }
    }

    if (isNewRow !== null) {
      if (isNewRow && !isRight) {
        state.favoriteNewRows[devId] = true;
      } else {
        delete state.favoriteNewRows[devId];
      }
    }

    // Wide cards can never have newRow or rightAlign
    const widePool = ['cam1', 'cam2', 'cam3', 'cam4', 'speaker'];
    widePool.forEach(id => {
      delete state.favoriteNewRows[id];
      delete state.favoriteRightAlign[id];
    });

    try {
      localStorage.setItem('truex_fav_new_rows', JSON.stringify(state.favoriteNewRows));
      localStorage.setItem('truex_fav_align', JSON.stringify(state.favoriteRightAlign));
      localStorage.setItem('truex_fav_order', JSON.stringify(updated));
    } catch (err) {}

    renderDeviceCards(anchorTop, devId, shouldAnimate);
  }

  function onFavPointerDown(e) {
    if (!state.favoriteReorderMode || e.button !== 0) return;
    const card = e.target.closest('#appFavoriteGrid [data-device-id]');
    if (!card) return;
    if (e.target.closest('.fav-nudge-btn')) return;
    const handle = e.target.closest('.fav-drag-handle');
    // Touch may only grab the handle, so a swipe on the card body still scrolls the page.
    if (e.pointerType === 'touch' && !handle) return;
    const origin = handle || card;

    favDragState = {
      pointerId: e.pointerId,
      origin,
      card,
      devId: card.dataset.deviceId,
      isWide: card.classList.contains('device-card-wide') || card.classList.contains('device-card-media-bar') || card.dataset.deviceId === 'speaker',
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      active: false,
      ghost: null,
      pendingPos: false,
      scroller: null,
      viewH: 0,
      _acc: 0,
      _lastFrame: 0,
      _loop: null,
      _scrollRect: null,
      _scrollTop: 0,
      _lastGhostMoveTime: 0
    };

    origin.addEventListener('pointermove', onFavPointerMove);
    origin.addEventListener('pointerup', onFavPointerUp);
    origin.addEventListener('pointercancel', onFavPointerCancel);
    origin.addEventListener('lostpointercapture', onFavPointerCancel);
    try {
      origin.setPointerCapture(e.pointerId);
    } catch (err) {}
    if (e.pointerType !== 'touch') e.preventDefault(); // no native image/text drag on mouse
  }

  function setupFavoriteGridDnD(favGrid) {
    if (!favGrid || favGrid._favDndBound) return;
    favGrid._favDndBound = true;
    favGrid.addEventListener('pointerdown', onFavPointerDown);
    // Safety net, bubble phase so the captured origin handlers always run first.
    window.addEventListener('pointerup', () => abortFavDrag());
    window.addEventListener('pointercancel', () => abortFavDrag());
    window.addEventListener('blur', () => abortFavDrag());
    document.addEventListener('visibilitychange', () => { if (document.hidden) abortFavDrag(); });
  }

  function nudgeFavoriteItem(devId, dir) {
    const list = getActiveFavoriteList();
    const idx = list.indexOf(devId);
    if (idx === -1) return;
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= list.length) return;
    commitFavoriteMove(devId, newIdx, null, true); // true: smooth FLIP glide when nudging
  }

  function resetFavoriteOrder() {
    try {
      localStorage.removeItem('truex_fav_order');
      localStorage.removeItem('truex_fav_align');
      localStorage.removeItem('truex_fav_new_rows');
    } catch (e) {}
    state.favoriteCustomList = null;
    state.favoriteNewRows = {};
    state.favoriteRightAlign = {};
    renderDeviceCards(null, null, true); // true: smooth FLIP glide back to defaults
    showToast('คืนค่าการจัดเรียงอุปกรณ์เริ่มต้นแล้ว', 'info');
  }

  function toggleFavoriteReorder(enable) {
    const sb = document.querySelector('.app-scroll-body');
    let anchorDevId = null;
    let anchorOffsetTop = 0;

    // Capture visual position of device card in user's current viewport
    if (sb) {
      const sbRect = sb.getBoundingClientRect();
      const cards = Array.from(document.querySelectorAll('#appFavoriteGrid [data-device-id]'));
      const visibleCard = cards.find(card => {
        const r = card.getBoundingClientRect();
        return r.bottom > (sbRect.top + 50) && r.top < (sbRect.bottom - 50);
      });
      if (visibleCard) {
        anchorDevId = visibleCard.dataset.deviceId;
        anchorOffsetTop = visibleCard.getBoundingClientRect().top - sbRect.top;
      }
    }

    if (state.favoriteLayoutMode !== 'bento' && enable !== false) return;
    state.favoriteReorderMode = (enable !== undefined) ? !!enable : !state.favoriteReorderMode;
    renderDeviceCards();

    // Scroll Anchoring: compensate for height shrinkage/expansion so user's view doesn't jump
    if (sb && anchorDevId) {
      const targetCard = document.querySelector(`#appFavoriteGrid [data-device-id="${anchorDevId}"]`);
      if (targetCard) {
        const sbRect = sb.getBoundingClientRect();
        const newOffsetTop = targetCard.getBoundingClientRect().top - sbRect.top;
        const delta = newOffsetTop - anchorOffsetTop;
        sb.scrollTop += delta;
      }
    } else if (state.favoriteReorderMode) {
      const favSection = document.getElementById('homeFavoritesSection');
      if (favSection) {
        favSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }

    if (!state.favoriteReorderMode) {
      showToast('บันทึกการจัดเรียงอุปกรณ์แล้ว', 'success');
    }
  }

  // Home Favorites & Devices View Grid (DUAL-ZONE INTERACTION WITH HERO ARTWORK)
  function renderDeviceCards(anchorTop = null, anchorDevId = null, shouldAnimate = false) {
    // 1. Home Favorites
    const favGrid = document.getElementById('appFavoriteGrid');
    const hasFavoriteDevices = getActiveFavoriteList().length > 0;
    if (favGrid) {
      const scroller = favScrollContainer ? favScrollContainer(favGrid) : document.querySelector('.app-scroll-body');
      let prevCardPositions = null;
      if (shouldAnimate && state.favoriteReorderMode && favGrid.children.length > 0) {
        prevCardPositions = getFavoriteCardPositions(favGrid, scroller);
      }

      // Any rebuild invalidates an in-flight drag (captured pointer + ghost frame).
      abortFavDrag();
      if (!hasFavoriteDevices) {
        favGrid.innerHTML = `<div class="device-empty-state"><i class="ph-bold ph-device-mobile"></i><strong>ยังไม่มีอุปกรณ์โปรด</strong><span>เพิ่มอุปกรณ์เพื่อเริ่มควบคุมบ้าน</span><button class="section-link" type="button" id="emptyFavoriteAddBtn">+ เพิ่มอุปกรณ์</button></div>`;
        document.getElementById('emptyFavoriteAddBtn')?.addEventListener('click', () => handleAddDeviceRequest('scan'));
      } else {
        const kebabHTML = (deviceId) => `<div class="dev-card-menu-wrap"><button class="dev-card-kebab" aria-label="เมนูเพิ่มเติม" data-device-id="${deviceId}" onclick="event.stopPropagation(); window.appAPI.toggleDeviceMenu(this)"><i class="ph-bold ph-dots-three-vertical"></i></button></div>`;

        // Sync header reorder controls & app-wide focus mode
        const defaultActions = document.getElementById('favHeadActionsDefault');
        const reorderActions = document.getElementById('favHeadActionsReordering');
        const reorderBadge = document.getElementById('favReorderBadge');
        const favSection = document.getElementById('homeFavoritesSection');
        const paneHome = document.getElementById('pane-home');
        if (defaultActions) defaultActions.hidden = state.favoriteReorderMode;
        const favReorderToggleBtn = document.getElementById('favReorderToggleBtn');
        if (favReorderToggleBtn) favReorderToggleBtn.hidden = (state.favoriteLayoutMode !== 'bento');
        if (reorderActions) reorderActions.hidden = !state.favoriteReorderMode;
        if (reorderBadge) reorderBadge.hidden = !state.favoriteReorderMode;
        if (favSection) favSection.classList.toggle('is-reordering', state.favoriteReorderMode);
        if (paneHome) paneHome.classList.toggle('reorder-focus-mode', state.favoriteReorderMode);

        favGrid.className = 'devices-grid' + (state.favoriteLayoutMode === 'bento' ? ' bento-grid' : '') + (state.favoriteReorderMode ? ' is-reordering' : '');

        if (!favGrid._reorderCaptureBound) {
          favGrid.addEventListener('click', (e) => {
            if (state.favoriteReorderMode && !e.target.closest('.fav-nudge-btn')) {
              e.stopPropagation();
              e.preventDefault();
            }
          }, true);
          favGrid._reorderCaptureBound = true;
        }

        if (state.favoriteLayoutMode === 'bento') {
          // --- BENTO ADAPTIVE AUTO-PACKING GRID ---
          const activeList = getActiveFavoriteList();
          const totalCount = activeList.length;
          favGrid.innerHTML = activeList.map((devId, idx) => {
            const isLoneDevice = (totalCount === 1);
            return renderBentoCardForDevice(devId, totalCount, idx, isLoneDevice, state.favoriteReorderMode);
          }).join('');

          if (state.favoriteReorderMode) {
            setupFavoriteGridDnD(favGrid);

            if (anchorTop != null && anchorDevId && scroller) {
              const moved = favGrid.querySelector(`[data-device-id="${anchorDevId}"]`);
              if (moved) scroller.scrollTop += moved.getBoundingClientRect().top - anchorTop;
            }

            if (shouldAnimate && prevCardPositions) {
              animateFavoriteGridReorder(favGrid, prevCardPositions, scroller);
            }
          }
        } else {
          // --- CLASSIC 1:1 UNIFORM GRID (Legacy) ---
          favGrid.innerHTML = `
            <!-- Hallway Light (Dual Zone) -->
            <div class="device-card ${state.lights.hallway.on ? 'is-active' : ''}" role="button" tabindex="0" aria-label="เปิดรายละเอียด${state.lights.hallway.name}" onclick="window.appAPI.openLightDetail('hallway')" onkeydown="if(event.key==='Enter'||event.key===' ') { event.preventDefault(); window.appAPI.openLightDetail('hallway'); }">
              <img src="assets/products/device-bulb.png" class="dev-card-artwork" alt="${state.lights.hallway.name}" />
              <div class="dev-card-top">
                ${kebabHTML('hallway')}
                <button class="switch-control" role="switch" aria-checked="${state.lights.hallway.on}" aria-label="สลับไฟทางเดินโถง" onclick="event.stopPropagation(); window.appAPI.toggleLight('hallway');"></button>
              </div>
              <div class="dev-card-info">
                <div class="dev-info-name">${state.lights.hallway.name}</div>
                <div class="dev-info-sub">${state.lights.hallway.on ? `สว่าง ${state.lights.hallway.brightness}%` : 'ปิดอยู่'}</div>
              </div>
            </div>

            <!-- Living Room AC (Dual Zone) -->
            <div class="device-card ${state.remotes.livingAc.power ? 'is-active' : ''}" role="button" tabindex="0" aria-label="เปิดรายละเอียด${state.remotes.livingAc.name}" onclick="window.appAPI.openAcDetail('livingAc')" onkeydown="if(event.key==='Enter'||event.key===' ') { event.preventDefault(); window.appAPI.openAcDetail('livingAc'); }">
              <img src="assets/products/ac.png" class="dev-card-artwork" alt="${state.remotes.livingAc.name}" />
              <div class="dev-card-top">
                ${kebabHTML('livingAc')}
                <button class="switch-control" role="switch" aria-checked="${state.remotes.livingAc.power}" aria-label="สลับแอร์ห้องรับแขก" onclick="event.stopPropagation(); window.appAPI.toggleRemote('livingAc');"></button>
              </div>
              <div class="dev-card-info">
                <div class="dev-info-name">${state.remotes.livingAc.name}</div>
                <div class="dev-info-sub">${state.remotes.livingAc.power ? `${state.remotes.livingAc.temp}°C • ${state.remotes.livingAc.mode}` : 'ปิดอยู่'}</div>
              </div>
            </div>
          `;
        }
      }
    }

    // 2. Full Device List (Devices Tab)
    const devListGrid = document.getElementById('fullDevicesList');
    if (devListGrid) {
      const allDevices = state.hasConnectedDevices ? [
        ...state.cameras.list.filter(camera => state.connectedDeviceIds.includes(camera.id)).map(camera => ({ ...camera, category: 'cameras' })),
        ...Object.values(state.lights).filter(light => state.connectedDeviceIds.includes(light.id)).map(light => ({ ...light, category: 'lights' })),
        ...Object.values(state.sensors).filter(sensor => state.connectedDeviceIds.includes(sensor.id)).map(sensor => ({ ...sensor, category: 'sensors' })),
        ...Object.values(state.remotes).filter(remote => state.connectedDeviceIds.includes(remote.id)).map(remote => ({ ...remote, category: 'remotes' }))
      ] : [];

      const filtered = allDevices.filter(d => {
        const matchRoom = state.deviceFilters.room === 'all' || d.room === state.deviceFilters.room;
        const matchCat = state.deviceFilters.category === 'all' || d.category === state.deviceFilters.category;
        return matchRoom && matchCat;
      });

      devListGrid.className = 'devices-grid' + (state.deviceViewMode === 'list' ? ' devices-list' : state.deviceViewMode === 'list-no-img' ? ' devices-list-no-img' : '');
      document.querySelectorAll('.devices-view-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-device-view') === state.deviceViewMode);
      });
      if (typeof window._syncDevicesPopovers === 'function') {
        window._syncDevicesPopovers();
      }
      if (filtered.length === 0) {
        devListGrid.innerHTML = `
          <div class="device-empty-state">
            <i class="ph-bold ph-device-mobile"></i>
            <strong>ยังไม่มีอุปกรณ์ในพื้นที่นี้</strong>
            <span>เพิ่มอุปกรณ์เครื่องแรกเพื่อเริ่มควบคุมบ้าน</span>
            <button class="section-link" type="button" id="emptyFullDevicesAddBtn">+ เพิ่มอุปกรณ์</button>
          </div>`;
        document.getElementById('emptyFullDevicesAddBtn')?.addEventListener('click', () => handleAddDeviceRequest('scan'));
      } else {
        let roomBulkHtml = '';
        if (state.deviceFilters.room !== 'all') {
          const roomControllable = filtered.filter(d => d.category === 'lights' || d.category === 'remotes');
          if (roomControllable.length > 0) {
            const activeControllable = roomControllable.filter(d => (d.category === 'lights' && d.on) || (d.category === 'remotes' && d.power));
            const hasActive = activeControllable.length > 0;
            const roomLights = filtered.filter(d => d.category === 'lights');

            roomBulkHtml = `
              <div class="room-quick-actions-bar">
                <span class="room-active-status ${hasActive ? '' : 'is-idle'}">
                  <i class="ph-bold ${hasActive ? 'ph-power' : 'ph-check-circle'}"></i>
                  ${hasActive ? `เปิดใช้งานอยู่ ${activeControllable.length} รายการ` : 'อุปกรณ์ทั้งหมดปิดอยู่'}
                </span>
                <div class="room-quick-btns">
                  ${hasActive ? `
                    <button type="button" class="room-action-pill off" onclick="window.appAPI.bulkTurnOffRoom('${state.deviceFilters.room}')">
                      <i class="ph-bold ph-power"></i> ปิดทั้งหมด
                    </button>
                  ` : (roomLights.length > 0 ? `
                    <button type="button" class="room-action-pill on" onclick="window.appAPI.bulkToggleRoomLights('${state.deviceFilters.room}', true)">
                      <i class="ph-bold ph-lightbulb"></i> เปิดไฟ
                    </button>
                  ` : '')}
                </div>
              </div>
            `;
          }
        }

        // Room line only when browsing all rooms — the active room filter pill already names the room
        const showRoomLabel = state.deviceFilters.room === 'all';
        const roomLine = (dev) => (showRoomLabel && dev.room ? `<div class="dev-info-room">${dev.room}</div>` : '');

        devListGrid.innerHTML = roomBulkHtml + filtered.map(d => {
          let cardHtml = '';
          let outsideHtml = '';

          if (d.category === 'lights') {
            cardHtml = `
              <div class="device-card dev-cat-lights ${d.on ? 'is-active' : ''}" role="button" tabindex="0" aria-label="เปิดรายละเอียด${d.name}" onclick="window.appAPI.openLightDetail('${d.id}')" onkeydown="if(event.key==='Enter'||event.key===' ') { event.preventDefault(); window.appAPI.openLightDetail('${d.id}'); }">
                <img src="assets/products/device-bulb.png" class="dev-card-artwork" alt="${d.name}" />
                <span class="dev-card-type-icon"><i class="ph-bold ph-lightbulb"></i></span>
                <div class="dev-card-top">
                  <div class="dev-card-menu-wrap"><button class="dev-card-kebab" aria-label="เมนูเพิ่มเติม" data-device-id="${d.id}" onclick="event.stopPropagation(); window.appAPI.toggleDeviceMenu(this)"><i class="ph-bold ph-dots-three-vertical"></i></button></div>
                  <button class="switch-control" role="switch" aria-checked="${d.on}" onclick="event.stopPropagation(); window.appAPI.toggleLight('${d.id}');"></button>
                </div>
                <div class="dev-card-info">
                  <div class="dev-info-name">${d.name}</div>
                  ${roomLine(d)}
                  <div class="dev-info-sub">${d.on ? `สว่าง ${d.brightness}%` : 'ปิดอยู่'}</div>
                </div>
              </div>`;
          } else if (d.category === 'sensors') {
            const sensorArtwork = d.id === 'bedroomWindow' ? 'assets/products/door-sensor2.png' : 'assets/products/door-sensor1.png';
            const isSafe = !d.open;
            cardHtml = `
              <div class="device-card dev-cat-sensors ${d.open ? 'is-alert' : 'is-safe'}" role="button" tabindex="0" aria-label="เปิดรายละเอียด${d.name}" onclick="window.appAPI.openSensorDetail('${d.id}')" onkeydown="if(event.key==='Enter'||event.key===' ') { event.preventDefault(); window.appAPI.openSensorDetail('${d.id}'); }">
                <img src="${sensorArtwork}" class="dev-card-artwork" alt="${d.name}" style="${d.open ? 'opacity: 1; filter: drop-shadow(0 0 10px rgba(220,38,38,0.3));' : 'opacity: 0.95;'}" />
                <span class="dev-card-type-icon"><i class="ph-bold ph-shield-check"></i></span>
                <div class="dev-card-top">
                  <div class="dev-card-menu-wrap"><button class="dev-card-kebab" aria-label="เมนูเพิ่มเติม" data-device-id="${d.id}" onclick="event.stopPropagation(); window.appAPI.toggleDeviceMenu(this)"><i class="ph-bold ph-dots-three-vertical"></i></button></div>
                  <span class="sensor-status-badge ${isSafe ? 'safe' : 'alert'}">
                    <i class="ph-bold ${isSafe ? 'ph-check-circle' : 'ph-warning-circle'}"></i>
                    ${d.open ? 'เปิดแง้มอยู่' : 'ปิดสนิท'}
                  </span>
                </div>
                <div class="dev-card-info">
                  <div class="dev-info-name">${d.name}</div>
                  ${roomLine(d)}
                  <div class="dev-info-sub ${d.open ? 'device-alert-copy' : 'device-safe'}">${d.open ? '<i class="ph-bold ph-warning-circle" aria-hidden="true"></i> มีการเปิดทิ้งไว้' : `แบต ${d.battery}%`}</div>
                </div>
              </div>`;
          } else if (d.category === 'cameras') {
            let camArtwork = 'assets/products/device-camera-cube.png';
            if (d.id === 'cam2') camArtwork = 'assets/products/device-camera-5pro.png';
            if (d.id === 'cam3') camArtwork = 'assets/products/cctv-solar.png';
            if (d.id === 'cam4') camArtwork = 'assets/products/device-camera-5pro.png';
            const camConn = d.connectionStatus || 'online';
            const camStatusLabel = camConn === 'offline' ? 'ออฟไลน์' : camConn === 'error' ? 'ขัดข้อง' : 'ออนไลน์';
            const camBadgeClass = camConn === 'online' ? 'safe' : camConn === 'offline' ? 'alert' : 'alert';
            const camBadgeIcon = camConn === 'online' ? 'ph-video-camera' : camConn === 'offline' ? 'ph-video-camera-slash' : 'ph-warning-circle';
            const svcPillsHtml = renderCameraServicePills(d, state.deviceViewMode);
            cardHtml = `
              <div class="device-card dev-cat-cameras ${camConn === 'online' ? 'is-active' : camConn === 'offline' ? 'is-offline' : 'is-alert'}" role="button" tabindex="0" aria-label="เปิดกล้อง${d.name}" onclick="window.appAPI.openCameraControl('${d.id}')" onkeydown="if(event.key==='Enter'||event.key===' ') { event.preventDefault(); window.appAPI.openCameraControl('${d.id}'); }">
                <img src="${camArtwork}" class="dev-card-artwork" alt="${d.name}" />
                <span class="dev-card-type-icon"><i class="ph-bold ph-video-camera"></i></span>
                <div class="dev-card-top">
                  <div class="dev-card-menu-wrap"><button class="dev-card-kebab" aria-label="เมนูเพิ่มเติม" data-device-id="${d.id}" onclick="event.stopPropagation(); window.appAPI.toggleDeviceMenu(this)"><i class="ph-bold ph-dots-three-vertical"></i></button></div>
                  <span class="sensor-status-badge ${camBadgeClass}">
                    <i class="ph-bold ${camBadgeIcon}"></i>
                    ${camStatusLabel}
                  </span>
                </div>
                <div class="dev-card-info">
                  <div class="dev-info-name">${d.name}</div>
                  ${roomLine(d)}
                  <div class="dev-info-sub">${camStatusLabel}</div>
                  ${svcPillsHtml}
                </div>
              </div>`;
            if (state.deviceViewMode === 'grid') {
              outsideHtml = renderCameraOutsidePills(d);
            }
          } else if (d.category === 'remotes') {
            const isAc = d.id === 'livingAc' || d.target === 'เครื่องปรับอากาศ';
            const artwork = isAc ? 'assets/products/ac.png' : 'assets/products/speaker.png';
            const remoteIcon = isAc ? 'ph-snowflake' : 'ph-speaker-simple-high';
            cardHtml = `
              <div class="device-card dev-cat-remotes ${d.power ? 'is-active' : ''}" role="button" tabindex="0" aria-label="เปิดรายละเอียด${d.name}" onclick="window.appAPI.openAcDetail('${d.id}')" onkeydown="if(event.key==='Enter'||event.key===' ') { event.preventDefault(); window.appAPI.openAcDetail('${d.id}'); }">
                <img src="${artwork}" class="dev-card-artwork" alt="${d.name}" />
                <span class="dev-card-type-icon"><i class="ph-bold ${remoteIcon}"></i></span>
                <div class="dev-card-top">
                  <div class="dev-card-menu-wrap"><button class="dev-card-kebab" aria-label="เมนูเพิ่มเติม" data-device-id="${d.id}" onclick="event.stopPropagation(); window.appAPI.toggleDeviceMenu(this)"><i class="ph-bold ph-dots-three-vertical"></i></button></div>
                  <button class="switch-control" role="switch" aria-checked="${d.power}" onclick="event.stopPropagation(); window.appAPI.toggleRemote('${d.id}');"></button>
                </div>
                <div class="dev-card-info">
                  <div class="dev-info-name">${d.name}</div>
                  ${roomLine(d)}
                  <div class="dev-info-sub">${d.temp ? `${d.temp}°C ${d.mode}` : (d.power ? 'เปิดอยู่ • บลูทูธ' : 'ปิดอยู่')}</div>
                </div>
              </div>`;
          }

          if (state.deviceViewMode === 'grid') {
            return `
              <div class="device-grid-item">
                ${cardHtml}
                ${outsideHtml}
              </div>`;
          }
          return cardHtml;
        }).join('');
      }
    }
  }

  function renderAiChatHistory() {
    const responses = document.getElementById('aiChatResponses');
    if (!responses) return;
    if (!state.aiChatHistory || !state.aiChatHistory.length) {
      responses.innerHTML = '';
      return;
    }
    responses.innerHTML = state.aiChatHistory.map(item => {
      if (item.role === 'user') {
        return `
          <div class="ai-msg-user">
            <div class="ai-msg-user-role"><span>คุณ</span> <i class="ph-bold ph-user"></i></div>
            <span>${item.text.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</span>
          </div>
        `;
      } else {
        return `
          <div class="ai-chat-response">
            <div class="ai-msg-role"><i class="ph-bold ph-sparkle"></i>TrueX AI</div>
            <span>${item.text.replace(/\n/g, '<br>')}</span>
          </div>
        `;
      }
    }).join('');
    responses.scrollTop = responses.scrollHeight;
  }

  // --- 4b. DEVICE CONTEXT MENU (Bottom Sheet) ---
  function getDeviceContextMenu(device) {
    const iconMap = { light: 'ph-lightbulb', camera: 'ph-video-camera', sensor: 'ph-detective', remote: 'ph-thermometer', speaker: 'ph-speaker-simple' };
    const catIcon = iconMap[device.type] || iconMap[device.category] || 'ph-device-mobile';
    const universal = [
      { icon: 'ph-arrow-right', label: 'ดูรายละเอียด', action: () => { if (device.type === 'light') openLightDetail(device.id); else if (device.type === 'remote' || device.type === 'speaker') openAcDetail(device.id); else if (device.type === 'sensor') openSensorDetail(device.id); else if (device.category === 'cameras') openCameraControl(device.id); } },
      { icon: 'ph-pencil-simple', label: 'ตั้งชื่อใหม่', action: () => showToast('แก้ไขชื่ออุปกรณ์', 'info') },
      { icon: 'ph-arrows-left-right', label: 'ย้ายห้อง', action: () => openRoomReassignSheet(device.id) },
      { icon: 'ph-share-network', label: 'แชร์กับครอบครัว', action: () => showToast('ส่งคำเชิญแล้ว', 'success') },
    ];
    const specific = [];
    if (device.category === 'lights' || device.type === 'light') {
      specific.push({ icon: 'ph-clock', label: 'ตั้งเวลาเปิด/ปิด', action: () => showToast('ตั้งเวลาสำเร็จ', 'success') });
      specific.push({ icon: 'ph-star', label: 'เพิ่มเป็นโปรด', action: () => showToast('เพิ่มในรายการโปรดแล้ว', 'success') });
    }
    if (device.category === 'cameras' || device.capabilities?.includes('camera')) {
      specific.push({ icon: 'ph-shield-check', label: 'ตั้งค่า AI Services', action: () => openCameraControl(device.id) });
      specific.push({ icon: 'ph-camera', label: 'บันทึกภาพหน้าจอ', action: () => showToast('บันทึกภาพแล้ว', 'success') });
      specific.push({ icon: 'ph-bell', label: 'ตั้งค่าการแจ้งเตือน', action: () => showToast('การแจ้งเตือนอัปเดตแล้ว', 'success') });
    }
    if (device.category === 'sensors' || device.type === 'sensor') {
      specific.push({ icon: 'ph-clock-counter-clockwise', label: 'ประวัติสถานะ', action: () => showToast('เปิดดูประวัติ', 'info') });
      specific.push({ icon: 'ph-bell-ringing', label: 'ตั้งค่าการแจ้งเตือน', action: () => showToast('การแจ้งเตือนอัปเดตแล้ว', 'success') });
    }
    if (device.category === 'remotes' && (device.target === 'เครื่องปรับอากาศ' || device.id === 'livingAc')) {
      specific.push({ icon: 'ph-clock', label: 'ตั้งเวลา', action: () => showToast('ตั้งเวลาสำเร็จ', 'success') });
      specific.push({ icon: 'ph-leaf', label: 'โหมดประหยัดพลังงาน', action: () => showToast('เปิดโหมดประหยัดแล้ว', 'success') });
    }
    const danger = [
      { icon: 'ph-trash', label: 'ลบอุปกรณ์', danger: true, action: () => showToast('ลบอุปกรณ์แล้ว', 'warning') }
    ];
    // Digital services relevant to this device — cameras sell ONE service at a time:
    // owned = status rows from the ladder state, plus a single upsell (next offer).
    const services = [];
    if (device.category === 'cameras' || device.capabilities?.includes('camera')) {
      const sub = getCameraServiceState(device.id);
      if (sub.cloudPlan === '7days') services.push({ icon: 'ph-cloud-check', name: 'TrueX Cloud 7 วัน', desc: 'บันทึกวิดีโอย้อนหลังบนคลาวด์', subscribed: true, color: 'ai-cloud' });
      else if (sub.cloudPlan === '30days') services.push({ icon: 'ph-cloud-check', name: 'Cloud Plus 30 วัน', desc: 'บันทึกวิดีโอย้อนหลัง 30 วัน', subscribed: true, color: 'ai-cloud' });
      if (sub.aiSecurity) services.push({ icon: 'ph-shield-check', name: 'AI Security Care', desc: 'ตรวจจับความผิดปกติ แจ้งเตือน 24 ชม.', subscribed: true, color: 'ai-sec' });
      if (sub.aiPet) services.push({ icon: 'ph-paw-print', name: 'AI Pet Care', desc: 'ติดตามกิจกรรมสัตว์เลี้ยง', subscribed: true, color: 'ai-pet' });
      const offer = getCameraUpSellOffer(device.id);
      if (offer.id !== 'fully-covered') {
        const pitch = cameraServicePitch[offer.id];
        services.push({
          camId: device.id,
          icon: pitch.icon,
          name: pitch.name,
          desc: pitch.benefits[0],
          subscribed: false,
          color: offer.id === 'ai-pet' ? 'ai-pet' : offer.id === 'ai-security' ? 'ai-sec' : 'ai-cloud'
        });
      } else {
        services.push({ icon: 'ph-seal-check', name: 'ครบทุกบริการของกล้องนี้แล้ว', desc: 'Cloud + AI ครบถ้วน', subscribed: true, color: 'ai-cloud' });
      }
    }
    if (device.category === 'sensors' || device.type === 'sensor') {
      services.push({ id: 'ai-security', icon: 'ph-shield-check', name: 'AI Security Care', desc: 'เพิ่มความปลอดภัยด้วย AI ตรวจจับอัตโนมัติ', subscribed: false, color: 'ai-sec' });
    }
    return { catIcon, items: [...universal, ...specific, ...danger], services };
  }

  function findDeviceById(id) {
    const all = [
      ...state.cameras.list.map(c => ({ ...c, category: 'cameras' })),
      ...Object.values(state.lights).map(l => ({ ...l, category: 'lights' })),
      ...Object.values(state.sensors).map(s => ({ ...s, category: 'sensors' })),
      ...Object.values(state.remotes).map(r => ({ ...r, category: 'remotes' }))
    ];
    return all.find(d => d.id === id);
  }

  let deviceContextTrigger = null;
  let deviceContextActions = [];
  function openDeviceContext(deviceId) {
    const sheet = document.getElementById('deviceContextSheet');
    const body = document.getElementById('deviceContextBody');
    const title = document.getElementById('deviceContextTitle');
    if (!sheet || !body) return;
    const device = findDeviceById(deviceId);
    if (!device) return;
    deviceContextTrigger = document.activeElement;
    const { catIcon, items, services } = getDeviceContextMenu(device);
    deviceContextActions = items;
    if (title) title.textContent = device.name;
    const servicesHTML = services.length ? `
      <div class="device-context-sep"></div>
      <div class="device-context-services">
        <div class="device-context-svc-label">บริการดิจิทัล</div>
        ${services.map(s => {
          const clickAttr = s.camId
            ? `onclick="window.appAPI.closeDeviceContext(); window.appAPI.openCameraServiceSheet('${s.camId}')"`
            : (!s.subscribed && s.id)
              ? `onclick="window.appAPI.closeDeviceContext(); window.appAPI.openServiceDetail('${s.id}')"`
              : '';
          const tag = s.subscribed
            ? '<span class="device-context-svc-status active"><i class="ph-bold ph-check-circle"></i> ใช้งานอยู่</span>'
            : '<span class="device-context-svc-status promo"><i class="ph-bold ph-arrow-right"></i> สมัคร</span>';
          return clickAttr
            ? `<button class="device-context-svc-card" ${clickAttr}>
                <div class="device-context-svc-icon ${s.color}"><i class="ph-bold ${s.icon}"></i></div>
                <div class="device-context-svc-info">
                  <div class="device-context-svc-name">${s.name}</div>
                  <div class="device-context-svc-desc">${s.desc}</div>
                </div>
                ${tag}
              </button>`
            : `<div class="device-context-svc-card">
                <div class="device-context-svc-icon ${s.color}"><i class="ph-bold ${s.icon}"></i></div>
                <div class="device-context-svc-info">
                  <div class="device-context-svc-name">${s.name}</div>
                  <div class="device-context-svc-desc">${s.desc}</div>
                </div>
                ${tag}
              </div>`;
        }).join('')}
      </div>` : '';
    body.innerHTML = `
      <div class="device-context-header">
        <div class="device-context-icon"><i class="ph-bold ${catIcon}"></i></div>
        <div>
          <div class="device-context-name">${device.name}</div>
          <div class="device-context-room">${device.room || ''}</div>
        </div>
      </div>
      ${items.map((item, i) => `
        <button class="device-context-item${item.danger ? ' danger' : ''}" data-ctx-idx="${i}">
          <i class="ph-bold ${item.icon}"></i><span>${item.label}</span>
        </button>`).join('')}
      ${servicesHTML}
    `;
    body.querySelectorAll('.device-context-item').forEach(el => {
      el.addEventListener('click', () => {
        const idx = parseInt(el.getAttribute('data-ctx-idx'), 10);
        closeDeviceContext();
        deviceContextActions[idx]?.action();
      });
    });
    sheet.classList.add('open');
  }
  function closeDeviceContext() {
    closeModalAnimated('deviceContextSheet', () => {
      deviceContextTrigger?.focus();
      deviceContextTrigger = null;
    });
  }
  function toggleDeviceMenu(btn) {
    const deviceId = btn.getAttribute('data-device-id');
    if (deviceId) openDeviceContext(deviceId);
  }

  // --- ROOM REASSIGNMENT & BULK ROOM ACTIONS ---
  let roomReassignDeviceId = null;
  let roomReassignTrigger = null;

  function openRoomReassignSheet(deviceId) {
    const sheet = document.getElementById('roomReassignSheet');
    const body = document.getElementById('roomReassignBody');
    if (!sheet || !body) return;

    const device = findDeviceById(deviceId);
    if (!device) return;

    roomReassignDeviceId = deviceId;
    roomReassignTrigger = document.activeElement;

    const rooms = [
      { id: 'ทางเข้าหน้าบ้าน', name: 'ทางเข้าหน้าบ้าน', icon: 'ph-door' },
      { id: 'ห้องรับแขก', name: 'ห้องรับแขก', icon: 'ph-armchair' },
      { id: 'ห้องนอน', name: 'ห้องนอน', icon: 'ph-bed' },
      { id: 'ห้องครัว', name: 'ห้องครัว', icon: 'ph-cooking-pot' },
      { id: 'ห้องทำงาน', name: 'ห้องทำงาน', icon: 'ph-desktop' },
      { id: 'ห้องน้ำ', name: 'ห้องน้ำ', icon: 'ph-drop' }
    ];

    const iconMap = { light: 'ph-lightbulb', camera: 'ph-video-camera', sensor: 'ph-shield-check', remote: 'ph-snowflake', speaker: 'ph-speaker-simple' };
    const devIcon = iconMap[device.type] || iconMap[device.category] || 'ph-device-mobile';

    body.innerHTML = `
      <div class="room-reassign-current">
        <div class="room-reassign-icon"><i class="ph-bold ${devIcon}"></i></div>
        <div class="room-reassign-info">
          <div class="room-reassign-name">${device.name}</div>
          <div class="room-reassign-curr-room">ห้องปัจจุบัน: <strong>${device.room || 'ยังไม่ได้ระบุ'}</strong></div>
        </div>
      </div>

      <div class="room-reassign-list">
        <span class="ctrl-sub-label" style="margin-bottom: 4px;">เลือกห้องที่ต้องการย้ายไป:</span>
        ${rooms.map(r => {
          const isSelected = device.room === r.id;
          return `
            <button type="button" class="room-reassign-option ${isSelected ? 'is-selected' : ''}" onclick="window.appAPI.reassignDeviceRoom('${deviceId}', '${r.id}')">
              <div class="room-reassign-opt-left">
                <i class="ph-bold ${r.icon}"></i>
                <span>${r.name}</span>
              </div>
              <i class="ph-bold ph-check room-reassign-check"></i>
            </button>
          `;
        }).join('')}
      </div>
    `;

    closeDeviceContext();
    sheet.classList.add('open');
  }

  function closeRoomReassign() {
    closeModalAnimated('roomReassignSheet', () => {
      roomReassignTrigger?.focus();
      roomReassignTrigger = null;
      roomReassignDeviceId = null;
    });
  }

  function reassignDeviceRoom(deviceId, newRoom) {
    let deviceName = '';
    // 1. Check in lights
    if (state.lights[deviceId]) {
      state.lights[deviceId].room = newRoom;
      deviceName = state.lights[deviceId].name;
    }
    // 2. Check in sensors
    else if (state.sensors[deviceId]) {
      state.sensors[deviceId].room = newRoom;
      deviceName = state.sensors[deviceId].name;
    }
    // 3. Check in cameras
    else if (state.cameras.list.find(c => c.id === deviceId)) {
      const cam = state.cameras.list.find(c => c.id === deviceId);
      cam.room = newRoom;
      deviceName = cam.name;
    }
    // 4. Check in remotes
    else if (state.remotes[deviceId]) {
      state.remotes[deviceId].room = newRoom;
      deviceName = state.remotes[deviceId].name;
    }

    addActivity(`ย้าย ${deviceName || 'อุปกรณ์'} ไปยัง${newRoom} สำเร็จ`, 'devices');
    closeRoomReassign();
    showToast(`ย้าย ${deviceName} ไปยัง${newRoom} เรียบร้อย`, 'success');
    renderAll();

    // If a device detail modal is currently open, refresh it
    const modal = document.getElementById('deviceDetailModal');
    if (modal && modal.classList.contains('open')) {
      if (state.lights[deviceId]) openLightDetail(deviceId);
      else if (state.remotes[deviceId]) openAcDetail(deviceId);
      else if (state.sensors[deviceId]) openSensorDetail(deviceId);
    }
  }

  function bulkToggleRoomLights(roomName, turnOn) {
    let count = 0;
    Object.values(state.lights).forEach(l => {
      if (l.room === roomName) {
        l.on = turnOn;
        count++;
      }
    });
    addActivity(`${turnOn ? 'เปิด' : 'ปิด'}ไฟทั้งหมดใน${roomName} (${count} ดวง)`, 'devices');
    showToast(`${turnOn ? 'เปิด' : 'ปิด'}ไฟทั้งหมดใน${roomName} แล้ว`, 'info');
    renderAll();
  }

  function bulkTurnOffRoom(roomName) {
    let count = 0;
    Object.values(state.lights).forEach(l => {
      if (l.room === roomName) {
        if (l.on) { l.on = false; count++; }
      }
    });
    Object.values(state.remotes).forEach(r => {
      if (r.room === roomName) {
        if (r.power) { r.power = false; count++; }
      }
    });
    addActivity(`ปิดอุปกรณ์ทั้งหมดใน${roomName}`, 'devices');
    showToast(`ปิดอุปกรณ์ทั้งหมดใน${roomName} เรียบร้อยแล้ว`, 'info');
    renderAll();
  }

  // --- 5. MODAL SYSTEM & NAVIGATION STACK ---

  // --- ANIMATION HELPERS (100ms Exit) ---
  function closeModalAnimated(modalId, callback) {
    const modal = document.getElementById(modalId);
    if (!modal || !modal.classList.contains('open')) {
      if (callback) callback();
      return;
    }
    modal.classList.add('is-closing');
    setTimeout(() => {
      modal.classList.remove('open', 'is-closing');
      if (callback) callback();
    }, 100);
  }

  function closeScreenAnimated(screenId, callback) {
    const el = document.getElementById(screenId);
    if (!el || el.hidden) {
      if (callback) callback();
      return;
    }
    el.classList.add('is-closing');
    setTimeout(() => {
      el.hidden = true;
      el.classList.remove('is-closing');
      if (callback) callback();
    }, 100);
  }

  // --- UNIFIED SCREEN NAVIGATION STACK ---
  const screenNavStack = [];

  function navPushScreen(screenId, openFn, closeFn, arg = null) {
    const top = screenNavStack[screenNavStack.length - 1];
    if (!top || top.screenId !== screenId) {
      screenNavStack.push({ screenId, openFn, closeFn, arg });
    }
  }

  function navPopScreen(screenId) {
    if (screenNavStack.length > 0) {
      const idx = screenNavStack.findLastIndex(item => item.screenId === screenId);
      if (idx !== -1) {
        screenNavStack.splice(idx, 1);
      }
    }
    return screenNavStack.length > 0 ? screenNavStack[screenNavStack.length - 1] : null;
  }

  // Reusable focus trap factory
  function createFocusTrap(modalId, closeFn, options = {}) {
    const { selector = 'button, a, input, select, textarea, [tabindex]:not([tabindex="-1"])', useOpenClass = false } = options;
    return function trapFocus(event) {
      const modal = document.getElementById(modalId);
      if (!modal) return;
      if (useOpenClass ? !modal.classList.contains('open') : modal.hidden) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeFn();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = [...modal.querySelectorAll(selector)]
        .filter(el => !el.disabled && el.getClientRects().length > 0);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
  }
  let addDeviceTrigger = null;
  let widgetSettingsTrigger = null;
  let globalMenuTrigger = null;
  let authGuardTrigger = null;
  let notiTrigger = null;
  let onboardingTrigger = null;
  let currentOnboardingStep = 1;

  let activeNotiFilter = 'all';

  const notificationsData = {
    promos: [
      { id: 'p0', type: 'promo', icon: 'ph-shield-check', title: 'สมัคร AI Security Care วันนี้', desc: 'ทดลองฟรี 30 วัน • ไม่ผูกมัด • ยกเลิกเมื่อไหร่ก็ได้', time: 'วันนี้', unread: true },
      { id: 'p1', type: 'promo', icon: 'ph-gift', title: 'TrueX Welcome Bonus', desc: 'รับฟรี! สิทธิความคุ้มครองดูแลบ้าน 30 วัน เมื่อเชื่อมต่ออุปกรณ์ชิ้นแรก', time: '10:00', unread: true },
      { id: 'p2', type: 'system', icon: 'ph-arrows-clockwise', title: 'อัปเดตระบบ Hub 2.4', desc: 'TrueX Hub พร้อมรองรับมาตรฐาน Matter 1.3 และประหยัดพลังงานขึ้น 20%', time: 'เมื่อวาน', unread: false },
      { id: 'p3', type: 'promo', icon: 'ph-sparkle', title: 'TrueX AI Care มิติใหม่', desc: 'เปิดตัวแพ็กเกจดูแลสัตว์เลี้ยงและผู้สูงอายุ แจ้งเตือนผ่าน LINE 24 ชม.', time: '2 วันที่แล้ว', unread: false }
    ],
    getHomeAlerts: () => {
      if (!state.hasConnectedDevices) return [];
      const alerts = [];

      // 1. Camera AI Event (Has Clip)
      alerts.push({
        id: 'al-weapon',
        type: 'security',
        icon: 'ph-shield-warning',
        title: 'ตรวจพบบุคคลถือวัตถุต้องสงสัย',
        desc: 'ผ่านบริการ AI Security Care • กล้องหน้าบ้าน • Cube QHD ตรวจพบบุคคลพร้อมวัตถุคล้ายมีด',
        time: '1 นาทีที่แล้ว',
        unread: true,
        cameraId: 'cam1'
      });

      // 1b. AI Pet Care Event (Has Clip)
      alerts.push({
        id: 'al-pet',
        type: 'pet',
        icon: 'ph-paw-print',
        title: 'ตรวจพบพฤติกรรมสัตว์เลี้ยงผิดปกติ',
        desc: 'ผ่านบริการ AI Pet Care • กล้องห้องรับแขก • 5 PRO AI ตรวจจับพฤติกรรมผิดปกติ',
        time: '2 นาทีที่แล้ว',
        unread: true,
        cameraId: 'cam2'
      });

      // 2. Door Sensor Alert (NO Clip - Sensor only)
      alerts.push({
        id: 'al-door-open',
        type: 'device',
        icon: 'ph-door-open',
        title: 'ประตูข้างบ้านเปิดค้างไว้เกินกำหนด',
        desc: 'เซนเซอร์แม่เหล็กตรวจพบประตูเปิดค้างนานกว่า 15 นาที',
        time: '3 นาทีที่แล้ว',
        unread: true
      });

      // 3. Camera AI Fall Detect (Has Clip)
      alerts.push({
        id: 'al-fall',
        type: 'security',
        icon: 'ph-person-simple-throw',
        title: 'ตรวจพบผู้สูงอายุล้มกะทันหัน',
        desc: 'ผ่านบริการ AI Security Care • กล้องห้องรับแขก • 5 PRO AI ตรวจจับการล้มที่พื้น',
        time: '5 นาทีที่แล้ว',
        unread: true,
        cameraId: 'cam2'
      });

      // 4. Smart Lock Auto-Locked (NO Clip - Smart Home action)
      alerts.push({
        id: 'h-lock',
        type: 'device',
        icon: 'ph-lock-key',
        title: 'ล็อกประตูดิจิทัลอัตโนมัติสำเร็จ',
        desc: 'ประตูดิจิทัลหน้าบ้านล็อกอัตโนมัติตามกำหนดเวลา',
        time: '10 นาทีที่แล้ว',
        unread: false
      });

      // 5. Camera AI Stranger (Has Clip)
      alerts.push({
        id: 'al-intruder',
        type: 'security',
        icon: 'ph-user-focus',
        title: 'ตรวจพบบุคคลแปลกหน้าเดินวนเวียน',
        desc: 'กล้องโรงจอดรถ • Solar 4G ตรวจพบบุคคลภายนอก',
        time: '15 นาทีที่แล้ว',
        unread: false,
        cameraId: 'cam3'
      });

      // 6. Sensor Battery Low (NO Clip - Maintenance)
      alerts.push({
        id: 'h-batt',
        type: 'system',
        icon: 'ph-battery-warning',
        title: 'แบตเตอรี่เซนเซอร์ประตูต่ำกว่า 20%',
        desc: 'เซนเซอร์หน้าบ้านเหลือแบตเตอรี่ 18% แนะนำให้เปลี่ยนถ่าน CR2032',
        time: '30 นาทีที่แล้ว',
        unread: false
      });

      // 7. Sensor & AC Normal State (NO Clip)
      alerts.push(
        { id: 'h1', type: 'device', icon: 'ph-door', title: 'ประตูหน้าบ้าน', desc: state.sensors.frontDoor.open ? 'ประตูหน้าเปิดอยู่' : 'ประตูหน้าปิดสนิทเรียบร้อย', time: '09:30', unread: state.sensors.frontDoor.open },
        { id: 'h2', type: 'device', icon: 'ph-thermometer-cold', title: 'แอร์ห้องรับแขก', desc: state.remotes.livingAc.power ? `เปิดทำงานที่ ${state.remotes.livingAc.temp}°C` : 'ปิดการทำงานแล้ว', time: '09:15', unread: false }
      );

      return alerts;
    }
  };

  // --- Notification visibility (shared filter for the inbox sheet + the header badge) ---
  function getVisibleHomeAlerts() {
    const prefs = state.notificationPrefs;
    return notificationsData.getHomeAlerts().filter((item) => {
      if (item.type === 'security' || item.type === 'pet') return prefs.security;
      if (item.type === 'device') return prefs.devices;
      return true;
    });
  }

  function getVisiblePromos() {
    const prefs = state.notificationPrefs;
    return prefs.services && prefs.master ? notificationsData.promos : [];
  }

  function renderNotifications() {
    const listContainer = document.getElementById('notiListContainer');
    const unreadCountEl = document.getElementById('notiUnreadCount');
    const badgeCount = document.getElementById('notiBadgeCount');
    const bellBtn = document.getElementById('btnNotifications');
    if (!listContainer) return;

    const prefs = state.notificationPrefs;
    const homeAlerts = getVisibleHomeAlerts();
    const promos = getVisiblePromos();
    const muted = !prefs.master || (!prefs.security && !prefs.devices && !prefs.services);

    const showHome = activeNotiFilter === 'all' || activeNotiFilter === 'home';
    const showPromo = activeNotiFilter === 'all' || activeNotiFilter === 'promo';
    const showActivity = activeNotiFilter === 'activity';

    let html = '';
    let totalUnread = promos.filter(p => p.unread).length + homeAlerts.filter(h => h.unread).length;

    if (unreadCountEl) {
      unreadCountEl.textContent = totalUnread > 0 ? `${totalUnread} รายการใหม่` : 'อ่านทั้งหมดแล้ว';
    }
    if (badgeCount) {
      badgeCount.hidden = totalUnread === 0;
      badgeCount.textContent = totalUnread > 9 ? '9+' : String(totalUnread);
    }
    if (bellBtn) {
      bellBtn.setAttribute('aria-label', totalUnread > 0 ? `ศูนย์การแจ้งเตือน ${totalUnread} รายการใหม่` : 'ศูนย์การแจ้งเตือน');
    }

    if (showHome) {
      html += `<div class="noti-group">
        <span class="noti-group-label">อุปกรณ์ในบ้าน</span>
        <div class="noti-card-group">`;
      if (homeAlerts.length === 0) {
        html += muted
          ? `<div class="noti-empty"><i class="ph-bold ph-bell-slash"></i><strong>ปิดการแจ้งเตือนแล้ว</strong><span>เปิดการแจ้งเตือนได้ใน การตั้งค่า > การแจ้งเตือน</span></div>`
          : `<div class="noti-empty">
          <i class="ph-bold ph-shield-check"></i>
          <strong>ไม่มีการแจ้งเตือนจากอุปกรณ์</strong>
          <span>เชื่อมต่ออุปกรณ์ในบ้านเพื่อเริ่มรับการแจ้งเตือนแบบเรียลไทม์</span>
        </div>`;
      } else {
        html += homeAlerts.map(item => `
          <div class="noti-item ${item.unread ? 'unread' : ''}">
            <div class="noti-icon type-${item.type}">
              <i class="ph-bold ${item.icon}"></i>
            </div>
            <div class="noti-meta">
              <div class="noti-header-row">
                <span class="noti-title">${item.title}</span>
                <span class="noti-time">${item.time}</span>
              </div>
              <p class="noti-desc">${item.desc}</p>
              ${item.cameraId ? `
                <div class="noti-action-row">
                  <button type="button" class="noti-clip-btn" onclick="window.appAPI.openQuickClipModal('${item.id}')">
                    <i class="ph-bold ph-play-circle"></i> ดูคลิปวิดีโอ (AI)
                  </button>
                </div>
              ` : ''}
            </div>
            ${item.unread ? '<div class="noti-unread-dot"></div>' : ''}
          </div>
        `).join('');
      }
      html += `</div></div>`;
    }

    // Activity group (historical) - dedicated quarantined tab
    if (showActivity) {
      const activityItems = activitiesToNotiItems(state.activities);
      html += `<div class="noti-group">
        <span class="noti-group-label">ประวัติความเคลื่อนไหว</span>
        <div class="noti-card-group">`;
      if (activityItems.length === 0) {
        html += `<div class="noti-empty">
          <i class="ph-bold ph-clock-counter-clockwise"></i>
          <strong>ยังไม่มีประวัติความเคลื่อนไหว</strong>
          <span>เมื่อมีการสั่งการอุปกรณ์หรือเปิดโหมด บันทึกจะแสดงที่นี่</span>
        </div>`;
      } else {
        html += activityItems.map(item => `
          <div class="noti-item activity-item-muted">
            <div class="noti-icon type-${item.type}">
              <i class="ph-bold ${item.icon}"></i>
            </div>
            <div class="noti-meta">
              <div class="noti-header-row">
                <span class="noti-title">${item.title}</span>
                <span class="noti-time">${item.time}</span>
              </div>
              ${item.desc ? `<p class="noti-desc">${item.desc}</p>` : ''}
            </div>
          </div>
        `).join('');
      }
      html += `</div></div>`;
    }

    if (showPromo) {
      html += `<div class="noti-group">
        <span class="noti-group-label">สิทธิพิเศษและข่าวสาร</span>
        <div class="noti-card-group">
          ${promos.map(item => `
            <div class="noti-item ${item.unread ? 'unread' : ''}">
              <div class="noti-icon type-${item.type}">
                <i class="ph-bold ${item.icon}"></i>
              </div>
              <div class="noti-meta">
                <div class="noti-header-row">
                  <span class="noti-title">${item.title}</span>
                  <span class="noti-time">${item.time}</span>
                </div>
                <p class="noti-desc">${item.desc}</p>
              </div>
              ${item.unread ? '<div class="noti-unread-dot"></div>' : ''}
            </div>
          `).join('')}
        </div>
      </div>`;
    }

    listContainer.innerHTML = html;
  }

  function openNotifications() {
    const modal = document.getElementById('notificationsModal');
    if (!modal) return;
    notiTrigger = document.activeElement;
    renderNotifications();
    modal.classList.add('open');
    lockScroll();
    document.getElementById('btnNotifications')?.setAttribute('aria-expanded', 'true');
    modal.querySelector('.modal-sheet')?.addEventListener('animationend', () => {
      document.getElementById('closeNotiBtn')?.focus({ preventScroll: true });
    }, { once: true });
  }

  function closeNotifications() {
    closeModalAnimated('notificationsModal', () => {
      unlockScroll();
      document.getElementById('btnNotifications')?.setAttribute('aria-expanded', 'false');
      notiTrigger?.focus();
      notiTrigger = null;
    });
  }

  const trapNotificationsFocus = createFocusTrap('notificationsModal', closeNotifications, { useOpenClass: true });

  function openAuthGuard(message) {
    const modal = document.getElementById('authGuardModal');
    if (!modal) return;
    authGuardTrigger = document.activeElement;
    if (message) {
      const desc = document.getElementById('authGuardDesc');
      if (desc) desc.textContent = message;
    }
    modal.classList.add('open');
    modal.querySelector('.modal-sheet')?.addEventListener('animationend', () => {
      document.getElementById('authGuardLoginBtn')?.focus({ preventScroll: true });
    }, { once: true });
  }

  function closeAuthGuard() {
    state.pendingPairingMethod = null;
    closeModalAnimated('authGuardModal', () => {
      authGuardTrigger?.focus();
      authGuardTrigger = null;
    });
  }

  const trapAuthGuardFocus = createFocusTrap('authGuardModal', closeAuthGuard, { useOpenClass: true });

  // --- FULL SCREEN ONBOARDING ENGINE ---
  let currentFsoSlide = 1;
  const totalFsoSlides = 3;

  function showFsoSlide(slideIndex) {
    currentFsoSlide = Math.max(1, Math.min(totalFsoSlides, slideIndex));
    const slides = document.querySelectorAll('.fso-slide');
    const dots = document.querySelectorAll('.fso-dot');
    const btnText = document.getElementById('fsoBtnText');
    const btnIcon = document.getElementById('fsoBtnIcon');

    slides.forEach(slide => {
      const isTarget = parseInt(slide.dataset.slide, 10) === currentFsoSlide;
      slide.classList.toggle('active', isTarget);
      slide.setAttribute('aria-hidden', String(!isTarget));
    });

    dots.forEach(dot => {
      const isTarget = parseInt(dot.dataset.goSlide, 10) === currentFsoSlide;
      dot.classList.toggle('active', isTarget);
      dot.setAttribute('aria-selected', String(isTarget));
      dot.tabIndex = isTarget ? 0 : -1;
    });

    const fso = document.getElementById('fullscreenOnboarding');
    if (fso) {
      fso.setAttribute('aria-labelledby', `fsoTitle${currentFsoSlide}`);
      fso.setAttribute('aria-describedby', `fsoDesc${currentFsoSlide}`);
    }

    if (btnText && btnIcon) {
      if (currentFsoSlide === totalFsoSlides) {
        btnText.textContent = 'เริ่มต้นใช้งาน';
        btnIcon.className = 'ph-bold ph-check-circle';
      } else {
        btnText.textContent = 'ถัดไป';
        btnIcon.className = 'ph-bold ph-arrow-right';
      }
    }
  }

  function nextFsoSlide() {
    if (currentFsoSlide < totalFsoSlides) {
      showFsoSlide(currentFsoSlide + 1);
    } else {
      finishFullscreenOnboarding();
    }
  }

  function prevFsoSlide() {
    if (currentFsoSlide > 1) {
      showFsoSlide(currentFsoSlide - 1);
    }
  }

  function openFullscreenOnboarding() {
    const fso = document.getElementById('fullscreenOnboarding');
    if (!fso) return;
    onboardingTrigger = document.activeElement;
    fso.hidden = false;
    showFsoSlide(1);
    document.getElementById('fsoPrimaryBtn')?.focus();
  }

  function closeFullscreenOnboarding() {
    closeScreenAnimated('fullscreenOnboarding', () => {
      onboardingTrigger?.focus();
      onboardingTrigger = null;
    });
  }

  function finishFullscreenOnboarding() {
    closeFullscreenOnboarding();
    applySimulationPreset('initial');
    handleAddDeviceRequest('scan');
  }

  const trapFullscreenOnboardingFocus = createFocusTrap('fullscreenOnboarding', finishFullscreenOnboarding);

  // --- HELP CENTER ---
  let helpCenterTrigger = null;

  function openHelpCenter(isBack = false) {
    const screen = document.getElementById('helpCenterScreen');
    if (!screen) return;
    closeGlobalMenuDirect();
    if (!isBack) {
      helpCenterTrigger = document.activeElement;
      navPushScreen('helpCenterScreen', (a, b) => openHelpCenter(b), closeHelpCenterDirect);
    }
    screen.hidden = false;
    document.getElementById('closeHelpCenterBtn')?.focus({ preventScroll: true });
  }

  function closeHelpCenterDirect(callback) {
    closeScreenAnimated('helpCenterScreen', () => {
      helpCenterTrigger?.focus();
      helpCenterTrigger = null;
      if (callback) callback();
    });
  }

  function closeHelpCenter() {
    const prev = navPopScreen('helpCenterScreen');
    closeHelpCenterDirect(() => {
      if (prev && typeof prev.openFn === 'function') {
        prev.openFn(prev.arg, true);
      }
    });
  }

  const trapHelpCenterFocus = createFocusTrap('helpCenterScreen', closeHelpCenter, { selector: 'button, summary, [tabindex]:not([tabindex="-1"])' });





  // --- MY SUBSCRIPTION PAGE ---
  let subscriptionTrigger = null;

  
  function getDeviceTypeIcon(category) {
    const icons = { lights: 'ph-lightbulb', sensors: 'ph-sensor', cameras: 'ph-video-camera', remotes: 'ph-broadcast' };
    return icons[category] || 'ph-device-mobile';
  }

  function getSubscriptions() {
    const cameras = (state.cameras && state.cameras.list) || [];
    let hasSecurity = false, hasPet = false, hasCloud = false;
    let secCams = 0, petCams = 0, cloudCams = 0;
    cameras.forEach(camera => {
      if (!state.connectedDeviceIds.includes(camera.id) || (camera.connectionStatus || 'online') !== 'online') return;
      const serviceIds = getCameraServiceIds(camera);
      if (serviceIds.includes('ai-security')) { hasSecurity = true; secCams++; }
      if (serviceIds.includes('ai-pet')) { hasPet = true; petCams++; }
      if (serviceIds.includes('cloud')) { hasCloud = true; cloudCams++; }
    });
    const subs = [];
    if (hasSecurity) subs.push({ id: 'ai-security', icon: 'ph-shield-check', name: 'AI Security Care', desc: 'ตรวจจับบุคคลและเสียงผิดปกติ แจ้งเตือน 24 ชม.', cams: secCams, price: 99, status: 'active', colorClass: 'ai-sec' });
    if (hasPet) subs.push({ id: 'ai-pet', icon: 'ph-paw-print', name: 'AI Pet Care', desc: 'ตรวจจับและแจ้งเตือนพฤติกรรมสัตว์เลี้ยงแบบอัตโนมัติ', cams: petCams, price: 79, status: 'active', colorClass: 'ai-pet' });
    if (hasCloud) subs.push({ id: 'cloud', icon: 'ph-cloud-arrow-up', name: 'TrueX Cloud Storage', desc: 'บันทึกวิดีโอย้อนหลัง 30 วัน ดูได้ทุกที่', cams: cloudCams, price: 49, status: 'active', colorClass: 'ai-cloud', usage: { used: 18.2, total: 50 } });
    return subs;
  }

  function getPaymentHistory() {
    return [
      { month: 'ส.ค. 2026', amount: 277, status: 'paid', label: 'ชำระแล้ว', service: 'AI Security Care + AI Pet Care + Cloud Storage', method: 'TrueMoney Wallet', date: '1 ส.ค. 2026 08:30' },
      { month: 'ก.ค. 2026', amount: 277, status: 'paid', label: 'ชำระแล้ว', service: 'AI Security Care + AI Pet Care + Cloud Storage', method: 'TrueMoney Wallet', date: '1 ก.ค. 2026 09:15' },
      { month: 'มิ.ย. 2026', amount: 198, status: 'paid', label: 'ชำระแล้ว', service: 'AI Security Care + Cloud Storage', method: 'Visa •••• 4242', date: '1 มิ.ย. 2026 08:45' },
    ];
  }

  function renderSubscriptionPage() {
    const body = document.getElementById('subscriptionBody');
    if (!body) return;
    const subs = getSubscriptions();
    const history = getPaymentHistory();

    if (subs.length === 0) {
      body.innerHTML = '<div class="sub-empty-state">'
        + '<div class="sub-empty-icon"><i class="ph-bold ph-receipt"></i></div>'
        + '<div class="sub-empty-title">ยังไม่มีบริการที่สมัคร</div>'
        + '<div class="sub-empty-desc">เลือกบริการดิจิทัลที่เหมาะกับบ้านของคุณ</div>'
        + '<button class="sub-empty-cta" onclick="window.appAPI.closeSubscription(); document.querySelector(\'[data-tab=addons]\').click();">เลือกบริการ</button>'
        + '</div>';
      return;
    }

    const totalPerMonth = subs.reduce((sum, s) => sum + s.price, 0);

    const servicesHTML = subs.map(s =>
      '<div class="sub-service-card">'
      + '<div class="sub-service-top">'
      + '<div class="sub-service-icon ' + s.colorClass + '"><i class="ph-bold ' + s.icon + '"></i></div>'
      + '<div class="sub-service-info">'
      + '<div class="sub-service-name">' + s.name + '</div>'
      + '<div class="sub-service-desc">' + s.desc + '</div>'
      + '</div></div>'
      + (s.id === 'cloud'
        ? '<div class="sub-service-meta"><span class="sub-service-cams">พื้นที่ใช้ไป ' + s.usage.used + ' GB / ' + s.usage.total + ' GB</span>'
          + '<span class="sub-service-price">฿' + s.price + '/เดือน</span></div>'
          + '<div class="svc-home-usage-bar slim"><span style="width: ' + Math.round(s.usage.used / s.usage.total * 100) + '%;"></span></div>'
        : '<div class="sub-service-meta">'
          + '<span class="sub-service-cams">กล้อง: ' + s.cams + ' ตัว</span>'
          + '<span class="sub-service-price">฿' + s.price + '/เดือน</span>'
          + '</div>')
      + '<div class="sub-service-meta">'
      + '<span class="sub-service-status ' + s.status + '">● ใช้งานอยู่</span>'
      + '</div>'
      + '<div class="sub-service-actions">'
      + '<button class="sub-service-manage-btn" onclick="window.appAPI.openServiceHome(\'' + s.id + '\')">จัดการ</button>'
      + '</div></div>'
    ).join('');

    const historyHTML = history.map(h =>
      '<div class="sub-history-item">'
      + '<div class="sub-history-left">'
      + '<div class="sub-history-top">'
      + '<span class="sub-history-month">' + h.month + '</span>'
      + '<span class="sub-history-amount">฿' + h.amount + '</span>'
      + '<span class="sub-history-badge ' + h.status + '">' + h.label + '</span>'
      + '</div>'
      + '<div class="sub-history-detail">'
      + '<span class="sub-history-service">' + h.service + '</span>'
      + '<span class="sub-history-meta">' + h.method + ' · ' + h.date + '</span>'
      + '</div>'
      + '</div>'
      + '<i class="ph-bold ph-caret-right sub-history-arrow"></i>'
      + '</div>'
    ).join('');

    body.innerHTML = '<div class="sub-section-title">บริการที่สมัครอยู่</div>'
      + servicesHTML
      + '<div class="sub-service-meta" style="justify-content: center; padding: 4px 0 12px;">'
      + '<span class="sub-service-price" style="font-size: var(--text-sm);">รวม ฿' + totalPerMonth + '/เดือน</span>'
      + '</div>'
      + '<button class="sub-browse-link" onclick="window.appAPI.closeSubscription(); document.querySelector(\'[data-tab=addons]\').click();">'
      + '<span>ดูบริการเพิ่ม</span><i class="ph-bold ph-caret-right"></i></button>'
      + '<div class="sub-section-title" style="margin-top: var(--space-6);">ประวัติการชำระเงิน</div>'
      + '<div class="sub-history-list">' + historyHTML + '</div>';
  }

  function openSubscriptionPage(isBack = false) {
    const screen = document.getElementById('subscriptionScreen');
    if (!screen) return;
    closeGlobalMenuDirect();
    if (!isBack) {
      subscriptionTrigger = document.activeElement;
      navPushScreen('subscriptionScreen', (a, b) => openSubscriptionPage(b), closeSubscriptionPageDirect);
    }
    renderSubscriptionPage();
    screen.hidden = false;
    document.getElementById('closeSubscriptionBtn')?.focus({ preventScroll: true });
  }

  function closeSubscriptionPageDirect(callback) {
    closeScreenAnimated('subscriptionScreen', () => {
      subscriptionTrigger?.focus();
      subscriptionTrigger = null;
      if (callback) callback();
    });
  }

  function closeSubscriptionPage() {
    const prev = navPopScreen('subscriptionScreen');
    closeSubscriptionPageDirect(() => {
      if (prev && typeof prev.openFn === 'function') {
        prev.openFn(prev.arg, true);
      }
    });
  }

  const trapSubscriptionFocus = createFocusTrap('subscriptionScreen', closeSubscriptionPage, { selector: 'button, [tabindex]:not([tabindex="-1"])' });

  // --- SERVICE HOME (post-purchase hub per digital service) ---
  let serviceHomeTrigger = null;

  const cloudMomentsData = [
    { id: 'm-sec-1', serviceId: 'ai-security', type: 'video', title: 'ตรวจพบบุคคลถือวัตถุต้องสงสัย', cameraId: 'cam1', location: 'ทางเข้าหน้าบ้าน', date: 'วันนี้ • 14:22', duration: '0:15', severity: 'critical', aiConfidence: '99%', badgeText: 'ฉุกเฉิน', description: 'ระบบตรวจพบบุคคลแปลกหน้าเดินผ่านรั้วหน้าบ้านพร้อมวัตถุคล้ายมีด กล้องบันทึกคลิป 15 วินาทีอัตโนมัติ', snapshot: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=600&q=80' },
    { id: 'm-sec-2', serviceId: 'ai-security', type: 'video', title: 'ตรวจพบผู้สูงอายุล้มกะทันหัน', cameraId: 'cam2', location: 'ห้องรับแขก', date: 'เมื่อวาน • 09:41', duration: '0:15', severity: 'critical', aiConfidence: '96%', badgeText: 'ฉุกเฉิน', description: 'ระบบ AI ตรวจจับการล้มและไม่มีการเคลื่อนไหวบริเวณพื้นห้องรับแขกเกิน 30 วินาที', snapshot: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=600&q=80' },
    { id: 'm-sec-3', serviceId: 'ai-security', type: 'video', title: 'ตรวจพบบุคคลแปลกหน้าเดินวนเวียน', cameraId: 'cam3', location: 'โรงจอดรถ', date: '2 วันที่แล้ว • 21:13', duration: '0:15', severity: 'warning', aiConfidence: '92%', badgeText: 'เฝ้าระวัง', description: 'พบบุคคลที่ไม่มีในฐานข้อมูลสมาชิก ยืนอยู่บริเวณโรงจอดรถนานผิดปกติ', snapshot: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80' },
    { id: 'm-sec-4', serviceId: 'ai-security', type: 'photo', title: 'ภาพนิ่ง: เสียงดังผิดปกติหน้าบ้าน', cameraId: 'cam1', location: 'ทางเข้าหน้าบ้าน', date: '3 วันที่แล้ว • 02:34', snapshot: 'https://images.unsplash.com/photo-1600607687939-ce05bf639797?auto=format&fit=crop&w=600&q=80' },
    { id: 'm-pet-1', serviceId: 'ai-pet', type: 'video', title: 'พฤติกรรมสัตว์เลี้ยงผิดปกติ', cameraId: 'cam2', location: 'ห้องรับแขก', date: 'วันนี้ • 10:05', duration: '0:12', severity: 'info', aiConfidence: '91%', badgeText: 'ทั่วไป', description: 'สัตว์เลี้ยงเห่าต่อเนื่องและเดินวนผิดจังหวะบริเวณโซนโซฟา ควรตรวจสอบอาการผิดปกติ', snapshot: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=600&q=80' },
    { id: 'm-pet-2', serviceId: 'ai-pet', type: 'video', title: 'โมเมนต์น่ารักประจำวัน', cameraId: 'cam2', location: 'ห้องรับแขก', date: 'เมื่อวาน • 16:48', duration: '0:30', severity: 'info', badgeText: 'ทั่วไป', description: 'ไฮไลต์คลิปสัตว์เลี้ยงที่ AI คัดเลือกให้อัตโนมัติในแต่ละวัน', snapshot: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=600&q=80' },
    { id: 'm-pet-3', serviceId: 'ai-pet', type: 'photo', title: 'ภาพนิ่ง: ช่วงพักกลางวัน', cameraId: 'cam2', location: 'ห้องรับแขก', date: '2 วันที่แล้ว • 13:20', snapshot: 'https://images.unsplash.com/photo-1518717758536-85ae29035b6d?auto=format&fit=crop&w=600&q=80' }
  ];

  function openServiceHome(serviceId, isBack = false) {
    const screen = document.getElementById('serviceHomeScreen');
    if (!screen) return;
    if (serviceId !== 'cloud' && !digitalServicesData[serviceId]) return;
    if (!isBack) {
      serviceHomeTrigger = document.activeElement;
      navPushScreen('serviceHomeScreen', (id, b) => openServiceHome(id, b), closeServiceHomeDirect, serviceId);
    }
    renderServiceHome(serviceId);
    screen.hidden = false;
    document.getElementById('closeServiceHomeBtn')?.focus({ preventScroll: true });
  }

  function closeServiceHomeDirect(callback) {
    closeScreenAnimated('serviceHomeScreen', () => {
      serviceHomeTrigger?.focus();
      serviceHomeTrigger = null;
      if (callback) callback();
    });
  }

  function closeServiceHome() {
    const prev = navPopScreen('serviceHomeScreen');
    closeServiceHomeDirect(() => {
      if (prev && typeof prev.openFn === 'function') {
        prev.openFn(prev.arg, true);
      }
    });
  }

  const trapServiceHomeFocus = createFocusTrap('serviceHomeScreen', closeServiceHome, { selector: 'button, [tabindex]:not([tabindex="-1"])' });

  function openServiceCamera(cameraId) {
    if (!state.cameras.list.some((c) => c.id === cameraId)) return;
    state.cameras.activeId = cameraId;
    openCameraControl();
  }

  function renderServiceHome(serviceId) {
    const body = document.getElementById('serviceHomeBody');
    const titleEl = document.getElementById('serviceHomeTitle');
    if (!body) return;
    const subs = getSubscriptions();
    const hasCloud = subs.some((s) => s.id === 'cloud');

    if (serviceId === 'cloud') {
      if (titleEl) titleEl.textContent = 'TrueX Cloud Storage';
      body.innerHTML = `
        <div class="svc-home-status">
          <div class="sub-service-icon ai-cloud"><i class="ph-bold ph-cloud-arrow-up"></i></div>
          <div>
            <div class="svc-home-name">TrueX Cloud Storage</div>
            <div class="svc-home-status-line active">● ใช้งานอยู่</div>
          </div>
        </div>
        <div class="svc-home-usage">
          <div class="svc-home-usage-head"><span>พื้นที่จัดเก็บคลิปและภาพ</span><strong>18.2 GB / 50 GB</strong></div>
          <div class="svc-home-usage-bar"><span style="width: 36%;"></span></div>
          <p class="svc-home-usage-note">บันทึกวิดีโอย้อนหลัง 30 วัน • ลบรายการเก่าสุดอัตโนมัติเมื่อพื้นที่เต็ม</p>
        </div>
        <div class="sub-section-title">บริการที่ใช้พื้นที่นี้</div>
        ${subs.filter((s) => s.id !== 'cloud').map((s) => `
          <button type="button" class="svc-home-link-row" onclick="window.appAPI.openServiceHome('${s.id}')">
            <i class="ph-bold ${s.icon}"></i>
            <span>${s.name}</span>
            <i class="ph-bold ph-caret-right"></i>
          </button>`).join('')}
        <div class="svc-home-billing">
          <div class="svc-home-billing-row"><span>ค่าบริการ</span><strong>฿49/เดือน</strong></div>
          <div class="svc-home-billing-row"><span>คิดค่าบริการรอบถัดไป</span><strong>1 ก.ย. 2026</strong></div>
          <button type="button" class="svc-home-billing-link" onclick="window.appAPI.closeServiceHome(); window.appAPI.openSubscription();">
            ดูประวัติการชำระเงิน <i class="ph-bold ph-caret-right"></i>
          </button>
        </div>`;
      return;
    }

    const service = digitalServicesData[serviceId];
    const sub = subs.find((s) => s.id === serviceId);
    const cams = state.cameras.list.filter((c) => getCameraServiceIds(c).includes(serviceId));
    const events = getSecurityEvents().filter((e) => getEventService(e)?.id === serviceId);
    const moments = cloudMomentsData.filter((m) => m.serviceId === serviceId);
    const isPet = serviceId === 'ai-pet';

    if (titleEl) titleEl.textContent = service.title;
    body.innerHTML = `
      <div class="svc-home-status">
        <div class="sub-service-icon ${isPet ? 'ai-pet' : 'ai-sec'}"><i class="ph-bold ${isPet ? 'ph-paw-print' : 'ph-shield-check'}"></i></div>
        <div>
          <div class="svc-home-name">${service.title}</div>
          <div class="svc-home-status-line active">● ใช้งานอยู่</div>
        </div>
      </div>

      <div class="sub-section-title">กล้องที่ใช้บริการ</div>
      ${cams.length ? cams.map((c) => `
        <button type="button" class="svc-home-cam-row" onclick="window.appAPI.openServiceCamera('${c.id}')">
          <span class="svc-home-cam-dot ${c.connectionStatus === 'online' ? 'on' : 'off'}"></span>
          <span class="svc-home-cam-copy"><strong>${c.name}</strong><span>${c.room} • ${c.model}</span></span>
          <i class="ph-bold ph-caret-right"></i>
        </button>`).join('') : '<p class="svc-home-muted">ยังไม่มีกล้องที่รองรับบริการนี้</p>'}

      <div class="sub-section-title">เหตุการณ์ล่าสุดจากบริการ</div>
      ${events.length ? events.map((e) => `
        <button type="button" class="svc-home-event-row" ${e.cameraId ? `onclick="window.appAPI.openQuickClipModal('${e.id}')"` : 'disabled'}>
          <span class="sev-dot sev-${e.severity || 'info'}"></span>
          <span class="svc-home-event-copy"><strong>${e.title}</strong><span>${e.location} • ${e.time}</span></span>
          ${e.cameraId ? '<i class="ph-bold ph-play-circle"></i>' : ''}
        </button>`).join('') : '<p class="svc-home-muted">ยังไม่มีเหตุการณ์จากบริการนี้</p>'}

      <div class="sub-section-title">Moments จากคลาวด์</div>
      ${hasCloud ? `
      <div class="svc-home-moments-grid">
        ${moments.map((m) => m.type === 'video' ? `
        <button type="button" class="svc-home-moment-tile" onclick="window.appAPI.openQuickClipModal('${m.id}')">
          <span class="svc-home-moment-thumb">
            <img src="${m.snapshot}" alt="${m.title}" loading="lazy" />
            <span class="svc-home-moment-play"><i class="ph-fill ph-play"></i></span>
            <span class="svc-home-moment-dur">${m.duration}</span>
          </span>
          <span class="svc-home-moment-caption"><strong>${m.title}</strong><span>${m.date}</span></span>
        </button>` : `
        <div class="svc-home-moment-tile is-photo">
          <span class="svc-home-moment-thumb">
            <img src="${m.snapshot}" alt="${m.title}" loading="lazy" />
            <span class="svc-home-moment-dur">ภาพนิ่ง</span>
          </span>
          <span class="svc-home-moment-caption"><strong>${m.title}</strong><span>${m.date}</span></span>
        </div>`).join('')}
      </div>` : `
      <button type="button" class="svc-home-cloud-upsell" onclick="window.appAPI.closeServiceHome(); document.querySelector('[data-tab=addons]').click();">
        <i class="ph-bold ph-cloud-arrow-up"></i>
        <span>เพิ่มแพ็กเกจ Cloud Storage เพื่อบันทึก moment สำคัญของบริการ</span>
        <i class="ph-bold ph-caret-right"></i>
      </button>`}

      <div class="svc-home-billing">
        <div class="svc-home-billing-row"><span>ค่าบริการ</span><strong>฿${sub ? sub.price : 0}/เดือน</strong></div>
        <div class="svc-home-billing-row"><span>คิดค่าบริการรอบถัดไป</span><strong>1 ก.ย. 2026</strong></div>
        <button type="button" class="svc-home-billing-link" onclick="window.appAPI.closeServiceHome(); window.appAPI.openSubscription();">
          ดูประวัติการชำระเงิน <i class="ph-bold ph-caret-right"></i>
        </button>
      </div>`;
  }


  // --- DIGITAL SERVICES LANDING SYSTEM ---
  let serviceDetailTrigger = null;

  const digitalServicesData = {
    'ai-security': {
      id: 'ai-security',
      title: 'AI Security Care',
      tag: 'ความปลอดภัย 24 ชม.',
      badge: 'แนะนำ',
      price: 'เริ่มต้น 99.- / เดือน',
      bannerImg: 'assets/header_ai_security.jpg',
      desc: 'ระบบผู้ช่วยดูแลความปลอดภัยในบ้านอัจฉริยะ ตรวจจับความเคลื่อนไหวและเสียงผิดปกติ แจ้งเตือนด่วนผ่านแอปและ LINE ตลอด 24 ชั่วโมง พร้อมระบบบันทึกภาพอัตโนมัติบนคลาวด์',
      features: [
        'AI Motion & Sound Detection ตรวจจับคน สัตว์เลี้ยง และเสียงดังผิดปกติ',
        'Realtime Push & LINE Notification ส่งคลิปแจ้งเตือนทันที',
        'Cloud Video History บันทึกย้อนหลัง 30 วัน ดูได้ทุกที่แม้เครื่องกล้องเสียหาย',
        'Two-Way Audio Talkback สื่อสารสองทางผ่านกล้องด้วยเสียงคมชัด',
        'คุ้มครองความเสียหายและประกันอุบัติเหตุในบ้านสูงสุด 50,000 บาท'
      ],
      isComingSoon: false
    },
    'ai-pet': {
      id: 'ai-pet',
      title: 'AI Pet Care',
      tag: 'ผู้ช่วย AI ดูแลสัตว์เลี้ยงเรียลไทม์',
      badge: 'ยอดนิยม',
      price: 'เลือกแพ็กเกจที่เหมาะกับคุณ',
      bannerImg: 'assets/header_ai_pet_care.jpg',
      desc: 'ผู้ช่วย AI อัจฉริยะ ตรวจจับ วิเคราะห์ และแจ้งเตือนพฤติกรรมของสัตว์เลี้ยงแบบอัตโนมัติ ผ่านกล้อง AI และแอป TrueX',
      features: [
        'แจ้งเตือนพฤติกรรมสำคัญแบบ Real-time เช่น พฤติกรรมผิดปกติ และเหตุการณ์เสี่ยง',
        'ตรวจจับและวิเคราะห์พฤติกรรมสัตว์เลี้ยง ทานอาหาร เล่น และนอนหลับ ตลอด 24 ชม.',
        'ดูภาพและวิดีโอเหตุการณ์ย้อนหลังได้ตามแพ็กเกจ Cloud Storage ที่สมัคร',
        'ใช้งานผ่านแอป TrueX เท่านั้น ดูฟีเจอร์ได้ครบในแอปเดียว'
      ],
      requirements: 'ใช้งานร่วมกับกล้องรุ่น PRO AI และแพ็กเกจ Cloud Storage (จำหน่ายแยกต่างหาก)',
      isComingSoon: false
    },
    'ai-elderly': {
      id: 'ai-elderly',
      title: 'AI Elderly Care',
      tag: 'สุขภาพและความปลอดภัยผู้สูงอายุ',
      badge: 'เร็วๆ นี้',
      price: 'เปิดตัวเร็วๆ นี้',
      bannerImg: null,
      desc: 'บริการดูแลความปลอดภัยสำหรับผู้สูงอายุและคนที่คุณห่วงใย ระบบตรวจจับการหกล้มอัตโนมัติด้วยเรดาร์และปุ่มกดฉุกเฉินเชื่อมต่อศูนย์ช่วยเหลือตลอด 24 ชั่วโมง',
      features: [
        'Fall Detection Radar ตรวจจับการหกล้มโดยไม่ต้องสวมใส่อุปกรณ์หรือติดกล้องส่วนตัว',
        'SOS Emergency Button เชื่อมต่อแจ้งเตือนสายด่วนครอบครัวทันที',
        'Daily Wellbeing Summary สรุปสุขภาวะและพฤติกรรมการใช้ชีวิตประจำวัน',
        'Nurse Call Center ศูนย์พยาบาลให้คำปรึกษาตลอด 24 ชม.'
      ],
      isComingSoon: true
    }
  };

  function openServiceDetail(serviceId) {
    const modal = document.getElementById('serviceDetailModal');
    const navTitleEl = document.getElementById('serviceDetailNavTitle');
    const bodyEl = document.getElementById('serviceDetailBody');
    const btnTextEl = document.getElementById('serviceSubscribeBtnText');
    const service = digitalServicesData[serviceId];
    if (!modal || !service || !bodyEl || service.isComingSoon) return;

    serviceDetailTrigger = document.activeElement;
    if (navTitleEl) navTitleEl.textContent = service.title;
    if (btnTextEl) btnTextEl.textContent = `สมัครรับบริการ (${service.price})`;

    bodyEl.innerHTML = `
      <div class="service-full-cover-banner">
        <img src="${service.bannerImg}" class="service-full-cover-img" alt="${service.title}" />
      </div>
      <div class="service-content-container">
        <div class="service-meta-block">
          <div class="service-badge-row">
            <span class="addon-mini-badge ${service.id === 'ai-security' ? 'badge-brand' : 'badge-violet'}">${service.badge}</span>
            <span class="service-tag-label">${service.tag}</span>
          </div>
          <h3 class="service-main-title">${service.title}</h3>
          <p class="service-main-desc">${service.desc}</p>
        </div>

        <!-- Plan & Price Card -->
        <div class="service-price-box">
          <div class="service-price-left">
            <span class="service-price-caption">ค่าบริการรายเดือน</span>
            <span class="service-price-value">${service.price}</span>
          </div>
          <div class="service-trial-badge">
            <i class="ph-bold ph-gift"></i>
            <span>ทดลองฟรี 30 วัน</span>
          </div>
        </div>

        <!-- Highlights & Benefits Section -->
        <div class="service-benefits-group">
          <div class="service-section-title">สิทธิประโยชน์ของบริการ</div>
          <div class="service-features-grid">
            ${service.features.map(f => `
              <div class="service-feature-card">
                <i class="ph-bold ph-check-circle"></i>
                <div class="service-feature-text">${f}</div>
              </div>
            `).join('')}
          </div>
        </div>
        ${service.requirements ? `
        <div class="service-requirements-note">
          <i class="ph-bold ph-info"></i>
          <span>${service.requirements}</span>
        </div>
        ` : ''}
      </div>
    `;

    const subBtn = document.getElementById('serviceSubscribeBtn');
    if (subBtn) {
      subBtn.onclick = () => {
        closeServiceDetail();
        if (!state.isLoggedIn) {
          openAuthGuard(`คุณยังไม่ได้เข้าสู่ระบบ กรุณาเข้าสู่ระบบด้วย TrueID เพื่อสมัครบริการ ${service.title}`);
        } else {
          window.open('https://identity.trueid.net/', '_blank', 'noopener');
        }
      };
    }

    modal.hidden = false;
    document.getElementById('closeServiceDetailBtn')?.focus({ preventScroll: true });
  }

  function closeServiceDetailDirect(callback) {
    closeScreenAnimated('serviceDetailModal', () => {
      serviceDetailTrigger?.focus();
      serviceDetailTrigger = null;
      if (callback) callback();
    });
  }

  function closeServiceDetail() {
    const prev = navPopScreen('serviceDetailModal');
    closeServiceDetailDirect(() => {
      if (prev && typeof prev.openFn === 'function') {
        prev.openFn(prev.arg, true);
      }
    });
  }

  const trapServiceDetailFocus = createFocusTrap('serviceDetailModal', closeServiceDetail);
  const trapDeviceContextFocus = createFocusTrap('deviceContextSheet', closeDeviceContext, { useOpenClass: true });
  const trapCameraServiceFocus = createFocusTrap('cameraServiceSheet', closeCameraServiceSheet, { useOpenClass: true });

  // --- MINI-APPS (OUTSOURCED SMART SERVICES) ARCHITECTURE ---
  const miniAppsData = [
    {
      id: 'ai-security',
      title: 'AI Security Care',
      shortTitle: 'AI Security',
      partner: 'TrueX Vision AI Partner',
      icon: 'ph-shield-check',
      iconClass: 'miniapp-icon-sec',
      iconImg: 'assets/icon-miniapp-security.png',
      subscribedStatusText: '● เฝ้าระวังปกติ • 2 กล้อง',
      unsubscribedStatusText: 'ตรวจจับบุคคล & มีด',
      promoBadge: 'ฟรี 30 วัน',
      isComingSoon: false,
      bannerImg: 'assets/header_ai_security.jpg'
    },
    {
      id: 'ai-pet',
      title: 'AI Pet Care',
      shortTitle: 'AI Pet Care',
      partner: 'PetSense AI Cloud',
      icon: 'ph-paw-print',
      iconClass: 'miniapp-icon-pet',
      iconImg: 'assets/icon-miniapp-pet.png',
      subscribedStatusText: '● แมวส้ม: พักผ่อน 45 น.',
      unsubscribedStatusText: 'ติดตามพฤติกรรม 24ชม.',
      promoBadge: 'ยอดนิยม',
      isComingSoon: false,
      bannerImg: 'assets/header_ai_pet_care.jpg'
    },
    {
      id: 'ai-elderly',
      title: 'AI Elderly Care',
      shortTitle: 'AI Elderly',
      partner: 'SilverCare Health Tech',
      icon: 'ph-heart-straight',
      iconClass: 'miniapp-icon-elder',
      iconImg: 'assets/icon-miniapp-elderly.png',
      subscribedStatusText: '🔒 เปิดตัวเร็วๆ นี้',
      unsubscribedStatusText: 'เรดาร์ตรวจจับหกล้ม',
      promoBadge: 'เร็วๆ นี้',
      isComingSoon: true,
      bannerImg: null
    }
  ];

  function renderMiniAppsZone() {
    const section = document.querySelector('.home-miniapps-section');
    const container = document.getElementById('miniAppsContainer');
    if (!container) return;

    // In Docked Mode, hide the separate bottom shelf
    if (state.miniAppPlacement === 'docked') {
      if (section) section.hidden = true;
      return;
    }
    if (section) section.hidden = false;

    container.innerHTML = miniAppsData.map(app => {
      const isSubscribed = !!state.miniApps[app.id]?.subscribed && !app.isComingSoon;
      
      let stateClass = '';
      let subClass = '';
      let subText = '';
      let ariaDesc = '';

      // Compact display titles (icons already have "AI" prominently in the artwork)
      const displayTitle = app.id === 'ai-security' ? 'Security' : (app.id === 'ai-pet' ? 'Pet Care' : 'Elderly');

      if (app.isComingSoon) {
        stateClass = 'is-soon';
        subClass = 'sub-soon';
        subText = 'เร็วๆ นี้';
        ariaDesc = `${app.title} (เปิดตัวเร็วๆ นี้)`;
      } else if (isSubscribed) {
        stateClass = 'is-subscribed';
        subClass = 'sub-owned';
        subText = 'เปิดแอป ↗';
        ariaDesc = `${app.title} (ซื้อแล้ว แตะเพื่อเปิดแอป)`;
      } else {
        stateClass = 'is-upsell';
        subClass = 'sub-upsell';
        subText = app.id === 'ai-security' ? 'ลองฟรี' : '฿79/ด.';
        ariaDesc = `${app.title} (บริการเสริม ${subText})`;
      }

      return `
        <button type="button" class="miniapp-launcher-card ${stateClass}" onclick="window.appAPI.handleMiniAppClick('${app.id}')" aria-label="${ariaDesc}">
          <div class="miniapp-launcher-icon-box">
            <img src="${app.iconImg}" class="miniapp-launcher-img" alt="${app.title}" />
          </div>
          <div class="miniapp-launcher-info">
            <span class="miniapp-launcher-title">${displayTitle}</span>
            <span class="miniapp-launcher-sub ${subClass}">${subText}</span>
          </div>
        </button>
      `;
    }).join('');
  }

  function handleMiniAppClick(appId) {
    const app = miniAppsData.find(a => a.id === appId);
    if (!app) return;
    const isSubscribed = !!state.miniApps[appId]?.subscribed && !app.isComingSoon;

    if (app.isComingSoon) {
      openMiniApp('ai-elderly');
    } else if (isSubscribed) {
      openMiniApp(appId);
    } else {
      openServiceDetail(appId);
    }
  }

  let miniAppTrigger = null;
  function openMiniApp(appId, isBack = false) {
    const modal = document.getElementById('miniAppModal');
    const titleEl = document.getElementById('miniAppNavTitle');
    const subEl = document.getElementById('miniAppNavSub');
    const body = document.getElementById('miniAppBody');
    if (!modal || !body) return;

    const app = miniAppsData.find(a => a.id === appId);
    if (!app) return;

    if (!isBack) {
      miniAppTrigger = document.activeElement;
      navPushScreen('miniAppModal', (id, b) => openMiniApp(id, b), closeMiniAppDirect, appId);
    }

    if (titleEl) titleEl.textContent = app.title;
    if (subEl) subEl.textContent = `ขับเคลื่อนโดย ${app.partner}`;

    if (appId === 'ai-security') {
      body.innerHTML = `
        <div class="miniapp-hero-banner">
          <img src="assets/header_ai_security.jpg" class="miniapp-hero-img" alt="AI Security Care" />
          <div class="miniapp-hero-overlay">
            <div class="miniapp-hero-info">
              <div>
                <div class="miniapp-hero-title">ระบบตรวจจับความปลอดภัย AI</div>
                <div style="font-size:11px; opacity:0.85;">เชื่อมโยงกล้อง 2 ตัว • ตรวจจับ 24 ชม.</div>
              </div>
              <span class="miniapp-hero-pill"><span class="miniapp-pulse-dot"></span> ปกติ</span>
            </div>
          </div>
        </div>

        <div class="miniapp-stat-grid">
          <div class="miniapp-stat-card">
            <span class="miniapp-stat-val" style="color:var(--status-safe);">ปกติ</span>
            <span class="miniapp-stat-label">สถานะบ้าน</span>
          </div>
          <div class="miniapp-stat-card">
            <span class="miniapp-stat-val">2</span>
            <span class="miniapp-stat-label">กล้องเชื่อมต่อ</span>
          </div>
          <div class="miniapp-stat-card">
            <span class="miniapp-stat-val" style="color:var(--app-brand);">0</span>
            <span class="miniapp-stat-label">เตือนภัยค้าง</span>
          </div>
        </div>

        <div class="miniapp-control-card">
          <div class="miniapp-control-row">
            <div class="miniapp-control-label">
              <i class="ph-bold ph-shield-check"></i>
              <span>ระบบ AI Guard เฝ้าระวังอัตโนมัติ</span>
            </div>
            <button type="button" class="btn-ctrl active" onclick="this.classList.toggle('active'); this.textContent = this.classList.contains('active') ? 'เปิด' : 'ปิด'; showToast('ปรับโหมด AI Guard เรียบร้อย', 'info');">เปิด</button>
          </div>
          <div class="miniapp-control-row">
            <div class="miniapp-control-label">
              <i class="ph-bold ph-polygon"></i>
              <span>เส้นขอบเขตตรวจจับ (Virtual Fence)</span>
            </div>
            <button type="button" class="btn-ctrl active" onclick="this.classList.toggle('active'); this.textContent = this.classList.contains('active') ? 'เปิด' : 'ปิด'; showToast('ปรับเส้นขอบเขตเรียบร้อย', 'info');">เปิด</button>
          </div>
        </div>

        <div class="sub-section-title">เหตุการณ์ AI ล่าสุดจากระบบพาร์ทเนอร์</div>
        <div class="miniapp-event-feed">
          <div class="miniapp-event-item">
            <div class="miniapp-event-icon miniapp-icon-sec"><i class="ph-bold ph-person"></i></div>
            <div class="miniapp-event-info">
              <div class="miniapp-event-title">ตรวจพบบุคคลผ่านหน้าบ้าน (AI แม่นยำ 98%)</div>
              <div class="miniapp-event-time">10:45 น. • กล้อง Cube QHD หน้าบ้าน</div>
            </div>
            <button type="button" class="btn-ctrl ctrl-small-btn" onclick="window.appAPI.openQuickClipModal('evt-sim-knife')"><i class="ph-bold ph-play"></i> คลิป</button>
          </div>
          <div class="miniapp-event-item">
            <div class="miniapp-event-icon miniapp-icon-sec"><i class="ph-bold ph-shield-check"></i></div>
            <div class="miniapp-event-info">
              <div class="miniapp-event-title">AI ตรวจสอบสภาพแวดล้อมอัตโนมัติ</div>
              <div class="miniapp-event-time">08:00 น. • ทุกจุดปลอดภัย</div>
            </div>
          </div>
        </div>

        <button type="button" class="miniapp-action-btn-full" onclick="showToast('ส่งสัญญาณไซเรนฉุกเฉินผ่าน Mini-App', 'warning')">
          <i class="ph-bold ph-warning-octagon"></i> สั่งเปิดไซเรนขับไล่ฉุกเฉิน
        </button>
      `;
    } else if (appId === 'ai-pet') {
      body.innerHTML = `
        <div class="miniapp-hero-banner">
          <img src="assets/header_ai_pet_care.jpg" class="miniapp-hero-img" alt="AI Pet Care" />
          <div class="miniapp-hero-overlay">
            <div class="miniapp-hero-info">
              <div>
                <div class="miniapp-hero-title">PetSense AI Diary & Monitor</div>
                <div style="font-size:11px; opacity:0.85;">สัตว์เลี้ยงที่ติดตาม: แมวส้ม (โซฟาห้องนั่งเล่น)</div>
              </div>
              <span class="miniapp-hero-pill" style="background:#a855f7;"><i class="ph-bold ph-paw-print"></i> พักผ่อน</span>
            </div>
          </div>
        </div>

        <div class="miniapp-stat-grid">
          <div class="miniapp-stat-card">
            <span class="miniapp-stat-val" style="color:#a855f7;">14.2 ชม.</span>
            <span class="miniapp-stat-label">เวลานอนวันนี้</span>
          </div>
          <div class="miniapp-stat-card">
            <span class="miniapp-stat-val">3 ครั้ง</span>
            <span class="miniapp-stat-label">กินอาหาร</span>
          </div>
          <div class="miniapp-stat-card">
            <span class="miniapp-stat-val" style="color:var(--status-safe);">92%</span>
            <span class="miniapp-stat-label">ดัชนีความสุข</span>
          </div>
        </div>

        <div class="sub-section-title">ไทม์ไลน์พฤติกรรมสัตว์เลี้ยงวันนี้</div>
        <div class="miniapp-event-feed">
          <div class="miniapp-event-item">
            <div class="miniapp-event-icon miniapp-icon-pet"><i class="ph-bold ph-moon"></i></div>
            <div class="miniapp-event-info">
              <div class="miniapp-event-title">แมวส้มนอนหลับบนเบาะนวม</div>
              <div class="miniapp-event-time">10:15 น. (หลับต่อเนื่อง 45 นาที)</div>
            </div>
          </div>
          <div class="miniapp-event-item">
            <div class="miniapp-event-icon miniapp-icon-pet"><i class="ph-bold ph-bowl-food"></i></div>
            <div class="miniapp-event-info">
              <div class="miniapp-event-title">แมวส้มทานอาหารเม็ดเรียบร้อย</div>
              <div class="miniapp-event-time">08:20 น. • ปริมาณประมาณ 35 กรัม</div>
            </div>
          </div>
          <div class="miniapp-event-item">
            <div class="miniapp-event-icon miniapp-icon-pet"><i class="ph-bold ph-sparkle"></i></div>
            <div class="miniapp-event-info">
              <div class="miniapp-event-title">AI ตัดต่อวิดีโอไฮไลต์ประจำวันอัตโนมัติ</div>
              <div class="miniapp-event-time">เมื่อวาน • ความยาว 15 วินาที</div>
            </div>
            <button type="button" class="btn-ctrl ctrl-small-btn" onclick="showToast('กำลังโหลดคลิปไฮไลต์สัตว์เลี้ยง...', 'info')"><i class="ph-bold ph-play"></i> ดู</button>
          </div>
        </div>

        <button type="button" class="miniapp-action-btn-outline" onclick="showToast('บันทึกการให้อาหารพิเศษเรียบร้อย', 'success')">
          <i class="ph-bold ph-plus-circle"></i> บันทึกการให้อาหาร/ขนม
        </button>
      `;
    } else if (appId === 'ai-elderly') {
      body.innerHTML = `
        <div class="miniapp-hero-banner" style="background:linear-gradient(135deg, #0d9488 0%, #115e59 100%); min-height:130px;">
          <div style="padding: 20px; color:#ffffff;">
            <div style="display:inline-flex; align-items:center; gap:6px; background:rgba(255,255,255,0.2); padding:3px 10px; border-radius:20px; font-size:11px; font-weight:700; margin-bottom:8px;">
              <i class="ph-bold ph-clock"></i> เปิดตัวไตรมาส 4 / 2026
            </div>
            <h3 style="font-size:18px; font-weight:800; margin:0 0 4px;">AI Elderly Care</h3>
            <p style="font-size:12px; opacity:0.9; margin:0;">ระบบเรดาร์ตรวจจับการหกล้มและปุ่มฉุกเฉินเชื่อมสายด่วน 24 ชม.</p>
          </div>
        </div>

        <div class="sub-section-title">ฟีเจอร์หลักที่จะเปิดให้บริการ</div>
        <div class="miniapp-control-card">
          <div class="miniapp-control-row">
            <div class="miniapp-control-label">
              <i class="ph-bold ph-person-simple-walk" style="color:#0d9488;"></i>
              <div>
                <div>Fall Detection Radar (mmWave)</div>
                <div style="font-size:11px; color:var(--app-text-muted); font-weight:normal;">ตรวจจับการล้มโดยไม่ต้องติดกล้องในห้องนอน เพื่อความเป็นส่วนตัว</div>
              </div>
            </div>
          </div>
          <div class="miniapp-control-row">
            <div class="miniapp-control-label">
              <i class="ph-bold ph-phone-call" style="color:#0d9488;"></i>
              <div>
                <div>24/7 SOS Nurse Care Center</div>
                <div style="font-size:11px; color:var(--app-text-muted); font-weight:normal;">ทีมพยาบาลโทรประสานงานครอบครัวทันทีเมื่อเกิดเหตุ</div>
              </div>
            </div>
          </div>
        </div>

        <div class="miniapp-control-card" style="background:var(--app-surface-hover); border-color:rgba(13,148,136,0.3);">
          <div style="font-size:13px; font-weight:700; color:var(--app-text-primary); margin-bottom:4px;">
            <i class="ph-bold ph-gift" style="color:#0d9488;"></i> รับสิทธิ์ทดลองใช้ Early Bird ลด 50%
          </div>
          <p style="font-size:11px; color:var(--app-text-muted); margin:0 0 10px;">ลงทะเบียนความสนใจล่วงหน้าเพื่อรับการแจ้งเตือนและสิทธิ์ทดลองฟรีคนแรก</p>
          <div style="display:flex; gap:8px;">
            <input type="tel" class="input-ctrl" id="elderlyRegisterTel" placeholder="ระบุเบอร์โทรศัพท์ (08x-xxx-xxxx)" style="flex:1;" value="081-234-5678" />
            <button type="button" class="btn-ctrl active" onclick="showToast('ลงทะเบียนสนใจ AI Elderly Care เรียบร้อยแล้ว!', 'success');" style="background:#0d9488; border-color:#0d9488; color:#fff;">ลงทะเบียน</button>
          </div>
        </div>
      `;
    }

    modal.hidden = false;
    document.getElementById('closeMiniAppBtn')?.focus({ preventScroll: true });
  }

  function closeMiniAppDirect(callback) {
    closeScreenAnimated('miniAppModal', () => {
      miniAppTrigger?.focus();
      miniAppTrigger = null;
      if (callback) callback();
    });
  }

  function closeMiniApp() {
    const prev = navPopScreen('miniAppModal');
    closeMiniAppDirect(() => {
      if (prev && typeof prev.openFn === 'function') {
        prev.openFn(prev.arg, true);
      }
    });
  }

  const trapMiniAppFocus = createFocusTrap('miniAppModal', closeMiniApp);

  function setMiniAppPlacement(placement) {
    state.miniAppPlacement = placement;
    showToast(placement === 'docked' ? 'มินิแอป: แนบใต้กล้องแต่ละตัว' : 'มินิแอป: Shelf แยกแถวล่าง', 'info');
    renderControllerState();
    renderMiniAppsZone();
    renderCamera();
  }

  function setMiniAppCustomerProfile(profile) {
    state.miniAppCustomerProfile = profile;
    if (profile === 'mixed') {
      state.miniApps['ai-security'].subscribed = true;
      state.miniApps['ai-pet'].subscribed = false;
      showToast('จำลอง: ลูกค้าทั่วไป (มีเฉพาะ Security Care)', 'info');
    } else if (profile === 'all') {
      state.miniApps['ai-security'].subscribed = true;
      state.miniApps['ai-pet'].subscribed = true;
      showToast('จำลอง: ลูกค้า VIP (ซื้อครบทุกบริการ)', 'success');
    } else if (profile === 'none') {
      state.miniApps['ai-security'].subscribed = false;
      state.miniApps['ai-pet'].subscribed = false;
      showToast('จำลอง: ลูกค้าใหม่ (Up-sell ทุกบริการ)', 'info');
    }
    renderControllerState();
    renderMiniAppsZone();
  }

  function toggleMiniAppSubscription(appId) {
    if (!state.miniApps[appId]) return;
    state.miniApps[appId].subscribed = !state.miniApps[appId].subscribed;
    if (state.miniApps['ai-security'].subscribed && state.miniApps['ai-pet'].subscribed) {
      state.miniAppCustomerProfile = 'all';
    } else if (!state.miniApps['ai-security'].subscribed && !state.miniApps['ai-pet'].subscribed) {
      state.miniAppCustomerProfile = 'none';
    } else {
      state.miniAppCustomerProfile = 'mixed';
    }
    renderControllerState();
    renderMiniAppsZone();
    const appName = appId === 'ai-security' ? 'AI Security Care' : 'AI Pet Care';
    const statusText = state.miniApps[appId].subscribed ? 'ซื้อบริการแล้ว (พร้อมใช้)' : 'ยังไม่ซื้อ (Up-sell)';
    showToast(`${appName}: ${statusText}`, 'info');
  }

  // --- CAMERA DIGITAL-SERVICE LADDER (per camera) ---
  // Ladder order: Cloud -> Cloud Plus -> Pet Care -> Security Care -> covered
  function getCameraServiceState(camId) {
    const cam = state.cameras.list.find(c => c.id === camId);
    if (!cam) return { cloudPlan: 'none', aiPet: false, aiSecurity: false };
    if (!state.cameraWaterfall) state.cameraWaterfall = {};
    if (!state.cameraWaterfall[camId]) {
      const active = new Set(cam.activeServices || []);
      state.cameraWaterfall[camId] = {
        cloudPlan: active.has('cloud') ? '30days' : 'none',
        aiSecurity: active.has('ai-security'),
        aiPet: active.has('ai-pet')
      };
    }
    return state.cameraWaterfall[camId];
  }

  function getCameraUpSellOffer(camId) {
    const sub = getCameraServiceState(camId);

    if (!sub.cloudPlan || sub.cloudPlan === 'none') {
      return {
        step: 1,
        id: 'cloud-7d',
        type: 'cloud',
        icon: 'ph-cloud-arrow-up',
        line: 'TrueX Cloud 7 วัน',
        detail: 'บันทึกคลิปย้อนหลัง',
        actionText: 'ทดลองฟรี',
        aria: 'Cloud 7 วัน ทดลองฟรี 30 วัน'
      };
    }
    if (sub.cloudPlan === '7days') {
      return {
        step: 2,
        id: 'cloud-upgrade-30d',
        type: 'cloud',
        icon: 'ph-cloud-check',
        line: 'TrueX Cloud Plus 30',
        detail: 'ขยายบันทึก 30 วัน',
        actionText: '+฿39/ด.',
        aria: 'Cloud Plus 30 วัน +฿39/ด.'
      };
    }
    if (!sub.aiPet) {
      return {
        step: 3,
        id: 'ai-pet',
        type: 'pet',
        icon: 'ph-paw-print',
        line: 'TrueX AI Pet Care',
        detail: 'เฝ้าสัตว์เลี้ยง 24 ชม.',
        actionText: '฿79/ด.',
        aria: 'Pet Care ฿79/ด.'
      };
    }
    if (!sub.aiSecurity) {
      return {
        step: 4,
        id: 'ai-security',
        type: 'security',
        icon: 'ph-shield-check',
        line: 'TrueX AI Security Care',
        detail: 'ตรวจจับผู้บุกรุกทันที',
        actionText: '฿99/ด.',
        aria: 'Security Care ฿99/ด.'
      };
    }
    return {
      step: 5,
      id: 'fully-covered',
      type: 'covered',
      icon: 'ph-seal-check',
      line: 'ครบทุกบริการ AI',
      detail: 'เปิดใช้งานครบทุกบริการแล้ว',
      actionText: 'ใช้งานอยู่',
      aria: 'ใช้ครบทุกบริการแล้ว'
    };
  }

  // Integrated per-camera service strip: Hardware-software docked footer
  function renderCamServiceStrip(camId) {
    // Mode 2: Docked Mini-Apps (เกาะใต้กล้องแต่ละตัวโดยตรง แสดงทั้ง 3 บริการพร้อม wording เดิม)
    if (state.miniAppPlacement === 'docked') {
      const isSecSub = !!state.miniApps['ai-security']?.subscribed;
      const isPetSub = !!state.miniApps['ai-pet']?.subscribed;

      const items = [
        {
          id: 'ai-security',
          name: 'Security',
          iconImg: 'assets/icon-miniapp-security.png',
          stateClass: isSecSub ? 'is-subscribed' : 'is-upsell',
          subClass: isSecSub ? 'sub-owned' : 'sub-upsell',
          subText: isSecSub ? 'เปิดแอป ↗' : 'ลองฟรี',
          aria: `AI Security Care ${isSecSub ? 'ซื้อแล้ว แตะเพื่อเปิดแอป' : 'บริการเสริม ลองฟรี'}`
        },
        {
          id: 'ai-pet',
          name: 'Pet Care',
          iconImg: 'assets/icon-miniapp-pet.png',
          stateClass: isPetSub ? 'is-subscribed' : 'is-upsell',
          subClass: isPetSub ? 'sub-owned' : 'sub-upsell',
          subText: isPetSub ? 'เปิดแอป ↗' : '฿79/ด.',
          aria: `AI Pet Care ${isPetSub ? 'ซื้อแล้ว แตะเพื่อเปิดแอป' : 'บริการเสริม ฿79/ด.'}`
        },
        {
          id: 'ai-elderly',
          name: 'Elderly',
          iconImg: 'assets/icon-miniapp-elderly.png',
          stateClass: 'is-soon',
          subClass: 'sub-soon',
          subText: 'เร็วๆ นี้',
          aria: 'AI Elderly Care เปิดตัวเร็วๆ นี้'
        }
      ];

      return `
        <div class="cam-docked-miniapps-row" role="region" aria-label="บริการดิจิทัลสำหรับกล้องนี้">
          ${items.map(item => `
            <button type="button" class="miniapp-launcher-card ${item.stateClass}" onclick="event.stopPropagation(); window.appAPI.handleMiniAppClick('${item.id}', '${camId}')" aria-label="${item.aria}">
              <div class="miniapp-launcher-icon-box">
                <img src="${item.iconImg}" class="miniapp-launcher-img" alt="${item.name}" />
              </div>
              <div class="miniapp-launcher-info">
                <span class="miniapp-launcher-title">${item.name}</span>
                <span class="miniapp-launcher-sub ${item.subClass}">${item.subText}</span>
              </div>
            </button>
          `).join('')}
        </div>
      `;
    }

    // Mode 1: Waterfall Strip เดิม
    const offer = getCameraUpSellOffer(camId);
    const covered = offer.id === 'fully-covered';
    const type = offer.type || 'cloud';

    return `
      <div class="cam-svc-strip type-${type}${covered ? ' is-covered' : ''}"
           role="button"
           tabindex="0"
           aria-label="บริการเสริมกล้อง ${offer.aria}"
           onclick="event.stopPropagation(); window.appAPI.handleCameraWaterfallClick('${camId}', '${offer.id}')"
           onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();window.appAPI.handleCameraWaterfallClick('${camId}','${offer.id}');}">
        <div class="cam-svc-strip-main">
          <div class="cam-svc-strip-icon-box">
            <i class="ph-bold ${offer.icon}" aria-hidden="true"></i>
          </div>
          <div class="cam-svc-strip-text-col">
            <div class="cam-svc-strip-line">
              <span class="cam-svc-strip-title">${offer.line}</span>
              ${offer.detail ? `<span class="cam-svc-strip-detail">· ${offer.detail}</span>` : ''}
            </div>
          </div>
        </div>
        <div class="cam-svc-strip-action">
          ${covered ? `
            <span class="cam-svc-pill-covered">
              <i class="ph-bold ph-check"></i>
              <span>ใช้งานอยู่</span>
            </span>
          ` : `
            <span class="cam-svc-pill-action">
              <span>${offer.actionText}</span>
              <i class="ph-bold ph-caret-right"></i>
            </span>
          `}
        </div>
      </div>
    `;
  }

  function setCameraWaterfallTier(tier, camId = 'cam1') {
    state.cameraWaterfallTier = tier;
    if (!state.cameraWaterfall) state.cameraWaterfall = {};
    if (!state.cameraWaterfall[camId]) {
      state.cameraWaterfall[camId] = { cloudPlan: 'none', aiSecurity: false, aiPet: false };
    }
    const sub = state.cameraWaterfall[camId];

    if (tier === 1) {
      sub.cloudPlan = 'none';
      sub.aiPet = false;
      sub.aiSecurity = false;
      showToast('ขั้น 1: ยังไม่มี Cloud (เสนอ Cloud 7 วัน)', 'info');
    } else if (tier === 2) {
      sub.cloudPlan = '7days';
      sub.aiPet = false;
      sub.aiSecurity = false;
      showToast('ขั้น 2: มี Cloud 7 วัน (เสนอ Cloud Plus 30 วัน)', 'info');
    } else if (tier === 3) {
      sub.cloudPlan = '30days';
      sub.aiPet = false;
      sub.aiSecurity = false;
      showToast('ขั้น 3: มี Cloud 30 วัน (เสนอ Pet Care)', 'info');
    } else if (tier === 4) {
      sub.cloudPlan = '30days';
      sub.aiPet = true;
      sub.aiSecurity = false;
      showToast('ขั้น 4: มี Pet Care (เสนอ Security Care)', 'info');
    } else if (tier === 5) {
      sub.cloudPlan = '30days';
      sub.aiPet = true;
      sub.aiSecurity = true;
      showToast('ขั้น 5: ครบทุกบริการของกล้องตัวนี้', 'success');
    }

    renderControllerState();
    renderDeviceCards();
    renderHomeCameraUpsell();
  }

  // Advance this camera's own ladder step (each camera progresses independently)
  function advanceCameraWaterfall(camId = 'cam1') {
    const current = getCameraUpSellOffer(camId).step;
    setCameraWaterfallTier(current >= 5 ? 1 : current + 1, camId);
  }

  function handleCameraWaterfallClick(camId, offerId) {
    if (offerId === 'fully-covered') {
      showToast('กล้องตัวนี้มีครบทุกบริการแล้ว', 'success');
      return;
    }
    openCameraServiceSheet(camId);
  }

  // --- CAMERA SERVICE PITCH SHEET (full price + benefits of the next ladder tier) ---
  // Copy sourced from digitalServicesData / cameraDigitalServices / the 30-day-trial promo.
  const cameraServicePitch = {
    'cloud-7d': {
      name: 'TrueX Cloud 7 วัน',
      icon: 'ph-cloud-arrow-up',
      price: 'ทดลองฟรี 30 วัน',
      priceNote: 'หลังทดลองใช้ เริ่มต้น ฿49/ด. (แพ็กเกจ Cloud 7 วัน)',
      benefits: [
        'บันทึกวิดีโอย้อนหลัง 7 วัน บนคลาวด์ความปลอดภัยสูง',
        'ดูคลิปเหตุการณ์ได้ทุกที่ แม้ตัวกล้องหายหรือถูกทำลาย',
        'แจ้งเตือนเหตุการณ์พร้อมคลิปผ่านแอป TrueX',
        'ไม่ผูกมัด ยกเลิกได้เมื่อไหร่ก็ได้'
      ]
    },
    'cloud-upgrade-30d': {
      name: 'Cloud Plus 30 วัน',
      icon: 'ph-cloud-check',
      price: '+฿39/ด.',
      priceNote: 'อัปเกรดจากแพ็กเกจ Cloud 7 วันของคุณ',
      benefits: [
        'ขยายการบันทึกวิดีโอย้อนหลังจาก 7 เป็น 30 วัน',
        'ดูวิดีโอทุกเหตุการณ์ย้อนหลังได้ครบทั้งเดือน',
        'สำรองคลิปอัตโนมัติทุกวัน ไม่มีเหตุการณ์สำคัญหลุด',
        'ยกเลิกอัปเกรดได้ทุกเมื่อ'
      ]
    },
    'ai-pet': {
      name: 'AI Pet Care',
      icon: 'ph-paw-print',
      price: '฿79/ด.',
      priceNote: 'ใช้งานร่วมกับกล้องรุ่น PRO AI',
      benefits: [
        'แจ้งเตือนพฤติกรรมผิดปกติและเหตุการณ์เสี่ยงแบบ Real-time',
        'ตรวจจับการทานอาหาร เล่น และนอนหลับของสัตว์เลี้ยงตลอด 24 ชม.',
        'ดูคลิปเหตุการณ์ย้อนหลังตามแพ็กเกจ Cloud ที่สมัคร'
      ]
    },
    'ai-security': {
      name: 'AI Security Care',
      icon: 'ph-shield-check',
      price: '฿99/ด.',
      priceNote: null,
      benefits: [
        'AI ตรวจจับคน สัตว์เลี้ยง และเสียงดังผิดปกติ',
        'แจ้งเตือนด่วนพร้อมคลิปผ่านแอปและ LINE แบบเรียลไทม์',
        'Two-Way Audio พูดคุยสองทางผ่านตัวกล้อง',
        'คุ้มครองประกันความเสียหายในบ้านสูงสุด 50,000 บาท'
      ]
    }
  };

  let cameraServiceTrigger = null;

  function openCameraServiceSheet(camId) {
    const sheet = document.getElementById('cameraServiceSheet');
    const body = document.getElementById('cameraServiceBody');
    if (!sheet || !body) return;
    const offer = getCameraUpSellOffer(camId);
    const pitch = cameraServicePitch[offer.id];
    if (!pitch) {
      showToast('กล้องตัวนี้มีครบทุกบริการแล้ว', 'success');
      return;
    }
    cameraServiceTrigger = document.activeElement;
    const cam = state.cameras.list.find(c => c.id === camId);
    body.innerHTML = `
      <div class="cam-svc-pitch-head">
        <div class="cam-svc-pitch-icon"><i class="ph-bold ${pitch.icon}" aria-hidden="true"></i></div>
        <div class="cam-svc-pitch-title">
          <div class="cam-svc-pitch-name">${pitch.name}</div>
          <div class="cam-svc-pitch-cam">${cam ? cam.name : ''}</div>
        </div>
      </div>
      <div class="cam-svc-pitch-price">${pitch.price}</div>
      ${pitch.priceNote ? `<div class="cam-svc-pitch-price-note">${pitch.priceNote}</div>` : ''}
      <ul class="cam-svc-pitch-benefits">
        ${pitch.benefits.map(b => `<li><i class="ph-bold ph-check" aria-hidden="true"></i><span>${b}</span></li>`).join('')}
      </ul>
      <button type="button" class="cam-svc-pitch-cta" onclick="window.appAPI.purchaseCameraService('${camId}')">
        <i class="ph-bold ph-arrow-circle-up-right" aria-hidden="true"></i> สมัครรับบริการ (จำลอง)
      </button>
    `;
    sheet.classList.add('open');
    sheet.querySelector('.modal-sheet')?.addEventListener('animationend', () => {
      document.getElementById('closeCameraServiceSheetBtn')?.focus({ preventScroll: true });
    }, { once: true });
  }

  function closeCameraServiceSheet() {
    closeModalAnimated('cameraServiceSheet', () => {
      if (cameraServiceTrigger && document.contains(cameraServiceTrigger)) cameraServiceTrigger.focus();
      cameraServiceTrigger = null;
    });
  }

  function purchaseCameraService(camId) {
    const offer = getCameraUpSellOffer(camId);
    if (offer.id === 'fully-covered' || !cameraServicePitch[offer.id]) return;
    if (!state.cameraWaterfall) state.cameraWaterfall = {};
    if (!state.cameraWaterfall[camId]) {
      state.cameraWaterfall[camId] = { cloudPlan: 'none', aiSecurity: false, aiPet: false };
    }
    const sub = state.cameraWaterfall[camId];
    if (offer.id === 'cloud-7d') sub.cloudPlan = '7days';
    else if (offer.id === 'cloud-upgrade-30d') sub.cloudPlan = '30days';
    else if (offer.id === 'ai-pet') sub.aiPet = true;
    else if (offer.id === 'ai-security') sub.aiSecurity = true;
    if (camId === 'cam1') state.cameraWaterfallTier = Math.min(offer.step + 1, 5);
    closeCameraServiceSheet();
    renderControllerState();
    renderDeviceCards();
    renderHomeCameraUpsell();
    showToast(`สมัครสำเร็จ (จำลอง): ${cameraServicePitch[offer.id].name}`, 'success');
  }

  function setFavoriteLayoutMode(mode) {
    if (mode !== 'bento' && state.favoriteReorderMode) {
      state.favoriteReorderMode = false;
    }
    state.favoriteLayoutMode = mode;
    renderControllerState();
    renderDeviceCards();
    showToast(mode === 'bento' ? 'สลับเป็นเลย์เอาต์: Bento อัจฉริยะ (Adaptive)' : 'สลับเป็นเลย์เอาต์: การ์ดจัตุรัสเดิม (Classic 1:1)', 'info');
  }

  function setFavoritePreset(preset) {
    state.favoritePreset = preset;
    state.favoriteCustomList = null;
    renderControllerState();
    renderDeviceCards();
    const labelMap = {
      '1': 'จำลอง 1 ชิ้น: แอร์ห้องรับแขก (Lone Hero เต็มแถว)',
      '3': 'จำลอง 3 ชิ้น: แอร์ห้องรับแขก + ไฟทางเดิน + ไฟห้องรับแขก',
      '5': 'จำลอง 5 ชิ้น: แอร์ + ไฟ 2 ดวง + เซนเซอร์คู่',
      '10': 'จำลอง 7 ชิ้น: แอร์ + ไฟ 2 ดวง + เซนเซอร์ 3 ตัว + ลำโพง'
    };
    showToast(labelMap[preset] || `จำลองอุปกรณ์ ${preset} ชิ้น`, 'info');
  }

  function randomizeFavoriteDevices() {
    const widePool = ['speaker'];
    const oneColPool = ['livingAc', 'hallway', 'livingRoom', 'frontDoor', 'bedroomWindow', 'smokeDetect'];
    const shuffled = arr => [...arr].sort(() => 0.5 - Math.random());
    const pickedWide = Math.random() > 0.5 ? ['speaker'] : [];
    const oneCount = [2, 4, 6][Math.floor(Math.random() * 3)];
    const pickedOne = shuffled(oneColPool).slice(0, oneCount);
    const picked = [...pickedWide, ...pickedOne];
    state.favoriteCustomList = picked;
    state.favoritePreset = 'random';
    renderControllerState();
    renderDeviceCards();
    showToast(`🎲 สุ่มอุปกรณ์ ${picked.length} ชิ้น — จัดแพ็กเต็มแถวไม่มีโหว่ (Auto-Pack)`, 'info');
  }

  function renderBentoCardForDevice(devId, totalCount, idx, isLoneDevice, isReordering = false) {
    function getRawCardHtml() {
      const kebabHTML = (deviceId) => `<div class="dev-card-menu-wrap"><button class="dev-card-kebab" aria-label="เมนูเพิ่มเติม" data-device-id="${deviceId}" onclick="event.stopPropagation(); window.appAPI.toggleDeviceMenu(this)"><i class="ph-bold ph-dots-three-vertical"></i></button></div>`;

    // Cameras: full-width hardware tiles (bigger area per product decision) — one branch for all four
    const wideCamArtwork = {
      cam1: 'assets/products/device-camera-cube.png',
      cam2: 'assets/products/device-camera-5pro.png',
      cam3: 'assets/products/cctv-solar.png',
      cam4: 'assets/products/device-camera-5pro.png'
    };
    if (wideCamArtwork[devId]) {
      const cam = state.cameras.list.find(c => c.id === devId) || { name: 'กล้อง', room: '' };
      const cs = cam.connectionStatus || (devId === 'cam3' ? 'offline' : 'online');
      const statusBadge = cs === 'online'
        ? '<span class="sensor-status-badge safe" style="padding: 1px 6px; font-size: 10px; font-weight: 700;"><span class="cam-pulse-dot"></span> ออนไลน์</span>'
        : '<span class="sensor-battery-pill" style="color: var(--truex-orange);">ออฟไลน์</span>';
      return `
        <div class="device-card-wide dev-card-cam-bento dev-cat-cameras" role="button" tabindex="0" aria-label="เปิดจัดการ${cam.name}" onclick="window.appAPI.openCameraControl('${cam.id}')" onkeydown="if(event.key==='Enter'||event.key===' ') { event.preventDefault(); window.appAPI.openCameraControl('${cam.id}'); }">
          <div class="dev-cam-main-row">
            <div class="dev-cam-thumb-box">
              <img src="${wideCamArtwork[devId]}" class="dev-cam-product-img" alt="${cam.name}" />
              ${cs === 'online' ? '<span class="dev-cam-online-dot" title="ออนไลน์"></span>' : ''}
            </div>
            <div class="dev-cam-meta-col">
              <div class="dev-cam-name">${cam.name}</div>
              <div class="dev-cam-desc-row">
                ${statusBadge}
                <span class="dev-cam-divider">•</span>
                <span class="dev-cam-room">${cam.room}</span>
              </div>
            </div>
            <div class="dev-cam-actions-col" onclick="event.stopPropagation()">
              <button type="button" class="dev-cam-open-btn" onclick="window.appAPI.openCameraControl('${cam.id}')" aria-label="เปิดดูกล้อง">
                <i class="ph-bold ph-video-camera"></i>
                <span>ดูสด</span>
              </button>
              ${kebabHTML(cam.id)}
            </div>
          </div>
          ${renderCamServiceStrip(cam.id)}
        </div>
      `;
    }

    if (devId === 'livingAc') {
      const ac = state.remotes.livingAc;
      if (isLoneDevice) {
        return `
          <div class="device-card bento-lone-hero dev-cat-remotes ${ac.power ? 'is-active' : ''}" role="button" tabindex="0" aria-label="เปิดรายละเอียด${ac.name}" onclick="window.appAPI.openAcDetail('livingAc')">
            <div class="dev-hero-header">
              <div class="dev-card-squircle-box">
                <img src="assets/products/ac.png" class="dev-card-squircle-img" alt="${ac.name}" />
              </div>
              <div class="dev-hero-titles">
                <div class="dev-hero-name">${ac.name}</div>
                <div class="dev-hero-room">${ac.room}</div>
              </div>
              <div class="dev-bento-actions" onclick="event.stopPropagation()">
                <button class="switch-control" role="switch" aria-checked="${ac.power}" aria-label="สลับแอร์ห้องรับแขก" onclick="window.appAPI.toggleRemote('livingAc');"></button>
                ${kebabHTML('livingAc')}
              </div>
            </div>
            <div class="dev-hero-body">
              <div class="dev-hero-temp-display">
                <span class="dev-hero-temp-num">${ac.power ? ac.temp : '--'}</span>
                <span class="dev-hero-temp-unit">°C</span>
                <span class="dev-hero-mode-pill">${ac.power ? ac.mode : 'ปิดอยู่'}</span>
              </div>
              ${ac.power ? `
                <div class="dev-hero-controls" onclick="event.stopPropagation()">
                  <button type="button" class="dev-quick-btn" onclick="window.appAPI.adjustTemp(-1)" aria-label="ลดอุณหภูมิ"><i class="ph-bold ph-minus"></i></button>
                  <button type="button" class="dev-quick-btn" onclick="window.appAPI.adjustTemp(1)" aria-label="เพิ่มอุณหภูมิ"><i class="ph-bold ph-plus"></i></button>
                </div>
              ` : `
                <div class="dev-info-off-hint" style="margin: 0;">แตะสวิตช์เพื่อเปิดเครื่อง</div>
              `}
            </div>
          </div>
        `;
      }

      return `
        <div class="device-card bento-medium dev-cat-remotes ${ac.power ? 'is-active' : ''}" role="button" tabindex="0" aria-label="เปิดรายละเอียด${ac.name}" onclick="window.appAPI.openAcDetail('livingAc')">
          <div class="dev-bento-top">
            <div class="dev-card-squircle-box">
              <img src="assets/products/ac.png" class="dev-card-squircle-img" alt="${ac.name}" />
            </div>
            <div class="dev-bento-actions">
              <button class="switch-control" role="switch" aria-checked="${ac.power}" aria-label="สลับแอร์ห้องรับแขก" onclick="event.stopPropagation(); window.appAPI.toggleRemote('livingAc');"></button>
              ${kebabHTML('livingAc')}
            </div>
          </div>
          <div class="dev-bento-info">
            <div class="dev-info-name" title="${ac.name}">${ac.name}</div>
          </div>
          <div class="dev-card-footer">
            ${ac.power ? `
              <span class="dev-state-chip is-value">
                <span class="dev-state-dot"></span>
                <span>${ac.temp}°C</span>
              </span>
              <span class="dev-footer-meta">${ac.mode}</span>
            ` : `
              <span class="dev-state-chip is-off">
                <span class="dev-state-dot"></span>
                <span>ปิดอยู่</span>
              </span>
            `}
          </div>
        </div>
      `;
    }

    if (devId === 'hallway') {
      const light = state.lights.hallway;
      return `
        <div class="device-card bento-medium dev-cat-lights ${light.on ? 'is-active' : ''}" role="button" tabindex="0" aria-label="เปิดรายละเอียด${light.name}" onclick="window.appAPI.openLightDetail('hallway')">
          <div class="dev-bento-top">
            <div class="dev-card-squircle-box">
              <img src="assets/products/device-bulb.png" class="dev-card-squircle-img" alt="${light.name}" />
            </div>
            <div class="dev-bento-actions">
              <button class="switch-control" role="switch" aria-checked="${light.on}" aria-label="สลับไฟทางเดินโถง" onclick="event.stopPropagation(); window.appAPI.toggleLight('hallway');"></button>
              ${kebabHTML('hallway')}
            </div>
          </div>
          <div class="dev-bento-info">
            <div class="dev-info-name" title="${light.name}">${light.name}</div>
          </div>
          <div class="dev-card-footer">
            ${light.on ? `
              <span class="dev-state-chip is-value">
                <span class="dev-state-dot"></span>
                <span>สว่าง ${light.brightness}%</span>
              </span>
            ` : `
              <span class="dev-state-chip is-off">
                <span class="dev-state-dot"></span>
                <span>ปิดอยู่</span>
              </span>
            `}
          </div>
        </div>
      `;
    }

    if (devId === 'livingRoom') {
      const light = state.lights.livingRoom;
      return `
        <div class="device-card bento-medium dev-cat-lights ${light.on ? 'is-active' : ''}" role="button" tabindex="0" aria-label="เปิดรายละเอียด${light.name}" onclick="window.appAPI.openLightDetail('livingRoom')">
          <div class="dev-bento-top">
            <div class="dev-card-squircle-box">
              <img src="assets/products/device-bulb.png" class="dev-card-squircle-img" alt="${light.name}" />
            </div>
            <div class="dev-bento-actions">
              <button class="switch-control" role="switch" aria-checked="${light.on}" aria-label="สลับไฟห้องรับแขก" onclick="event.stopPropagation(); window.appAPI.toggleLight('livingRoom');"></button>
              ${kebabHTML('livingRoom')}
            </div>
          </div>
          <div class="dev-bento-info">
            <div class="dev-info-name" title="${light.name}">${light.name}</div>
          </div>
          <div class="dev-card-footer">
            ${light.on ? `
              <span class="dev-state-chip is-value">
                <span class="dev-state-dot"></span>
                <span>สว่าง ${light.brightness}%</span>
              </span>
            ` : `
              <span class="dev-state-chip is-off">
                <span class="dev-state-dot"></span>
                <span>ปิดอยู่</span>
              </span>
            `}
          </div>
        </div>
      `;
    }

    if (devId === 'frontDoor') {
      const door = state.sensors.frontDoor;
      return `
        <div class="device-card bento-medium dev-cat-sensors ${door.open ? 'is-alert' : 'is-safe'}" role="button" tabindex="0" aria-label="เปิดรายละเอียด${door.name}" onclick="window.appAPI.openSensorDetail('frontDoor')">
          <div class="dev-bento-top">
            <div class="dev-card-squircle-box">
              <i class="ph-bold ${door.open ? 'ph-door-open' : 'ph-door'}" style="font-size: 20px;"></i>
            </div>
            <div class="dev-bento-actions">
              <span class="sensor-battery-pill"><i class="ph-bold ph-battery-charging"></i> ${door.battery}%</span>
              ${kebabHTML('frontDoor')}
            </div>
          </div>
          <div class="dev-bento-info">
            <div class="dev-info-name" title="${door.name}">${door.name}</div>
          </div>
          <div class="dev-card-footer">
            <span class="dev-state-chip ${door.open ? 'chip-alert' : ''}">
              <span class="dev-state-dot"></span>
              <span>${door.open ? 'เปิดแง้ม' : 'ปลอดภัย'}</span>
            </span>
            <span class="dev-footer-meta">เช็กล่าสุด 10 น.</span>
          </div>
        </div>
      `;
    }

    if (devId === 'bedroomWindow') {
      const windowSensor = state.sensors.bedroomWindow || { name: 'หน้าต่างห้องนอน', open: false, battery: 88 };
      return `
        <div class="device-card bento-medium dev-cat-sensors ${windowSensor.open ? 'is-alert' : 'is-safe'}" role="button" tabindex="0" aria-label="เปิดรายละเอียด${windowSensor.name}" onclick="window.appAPI.openSensorDetail('bedroomWindow')">
          <div class="dev-bento-top">
            <div class="dev-card-squircle-box">
              <i class="ph-bold ${windowSensor.open ? 'ph-screencast' : 'ph-app-window'}" style="font-size: 20px;"></i>
            </div>
            <div class="dev-bento-actions">
              <span class="sensor-battery-pill"><i class="ph-bold ph-battery-charging"></i> ${windowSensor.battery}%</span>
              ${kebabHTML('bedroomWindow')}
            </div>
          </div>
          <div class="dev-bento-info">
            <div class="dev-info-name" title="${windowSensor.name}">${windowSensor.name}</div>
          </div>
          <div class="dev-card-footer">
            <span class="dev-state-chip ${windowSensor.open ? 'chip-alert' : ''}">
              <span class="dev-state-dot"></span>
              <span>${windowSensor.open ? 'เปิดแง้ม' : 'ปลอดภัย'}</span>
            </span>
            <span class="dev-footer-meta">เช็กล่าสุด 25 น.</span>
          </div>
        </div>
      `;
    }

    if (devId === 'smokeDetect') {
      const smoke = state.sensors.smokeDetect || { name: 'ตรวจจับควัน', open: false, safe: true, battery: 96 };
      return `
        <div class="device-card bento-medium dev-cat-sensors is-safe" role="button" tabindex="0" aria-label="เปิดรายละเอียด${smoke.name}" onclick="showToast('ปกติ', 'success')">
          <div class="dev-bento-top">
            <div class="dev-card-squircle-box">
              <i class="ph-bold ph-shield-check" style="font-size: 20px;"></i>
            </div>
            <div class="dev-bento-actions">
              <span class="sensor-battery-pill"><i class="ph-bold ph-battery-charging"></i> ${smoke.battery}%</span>
              ${kebabHTML('smokeDetect')}
            </div>
          </div>
          <div class="dev-bento-info">
            <div class="dev-info-name" title="${smoke.name}">${smoke.name}</div>
          </div>
          <div class="dev-card-footer">
            <span class="dev-state-chip">
              <span class="dev-state-dot"></span>
              <span>ปลอดภัย</span>
            </span>
            <span class="dev-footer-meta">ออนไลน์ 24 ชม.</span>
          </div>
        </div>
      `;
    }

    if (devId === 'speaker') {
      const speaker = state.remotes.speaker || { id: 'speaker', name: 'ลำโพงอัจฉริยะ', power: true };
      return `
        <div class="device-card-media-bar dev-cat-remotes ${speaker.power ? 'is-active' : ''}" role="button" tabindex="0" aria-label="เปิดจัดการ${speaker.name}" onclick="window.appAPI.openAcDetail('speaker')">
          <div class="dev-media-left">
            <div class="dev-card-squircle-box">
              <img src="assets/products/speaker.png" class="dev-card-squircle-img" alt="${speaker.name}" />
            </div>
            <div class="dev-media-info">
              <div class="dev-media-title">${speaker.name}</div>
              <div class="dev-media-sub">
                <i class="ph-bold ph-music-notes"></i>
                <span>${speaker.power ? 'TrueID Music • Acoustic Chill' : 'พักการเล่น (สแตนด์บาย)'}</span>
              </div>
            </div>
          </div>
          <div class="dev-media-actions" onclick="event.stopPropagation()">
            ${speaker.power ? `
              <button type="button" class="dev-media-play-btn" aria-label="หยุดชั่วคราว" title="หยุดชั่วคราว" onclick="showToast('สลับเล่น/หยุดเพลงบนลำโพง', 'info')">
                <i class="ph-bold ph-pause"></i>
              </button>
            ` : ''}
            <button class="switch-control" role="switch" aria-checked="${speaker.power}" aria-label="สลับเปิดปิดลำโพง" onclick="window.appAPI.toggleRemote('speaker');"></button>
            ${kebabHTML('speaker')}
          </div>
        </div>
      `;
    }

    return '';
  }

  let cardHtml = getRawCardHtml();
  if (!cardHtml) return '';
  const isWideCard = devId === 'speaker' || devId.startsWith('cam');
  const isRight = !isWideCard && !!(state.favoriteRightAlign && state.favoriteRightAlign[devId]);
  const isNewRow = !isWideCard && !isRight && !!(state.favoriteNewRows && state.favoriteNewRows[devId]);
  const alignClass = isRight ? ' fav-align-right' : (isNewRow ? ' fav-new-row' : '');

  if (isReordering) {
    const reorderBar = `
      <div class="fav-reorder-bar" onclick="event.stopPropagation()">
        <span class="fav-drag-handle" title="ลากเพื่อย้ายตำแหน่ง"><i class="ph-bold ph-dots-six-vertical"></i></span>
        <div class="fav-nudge-group">
          <button type="button" class="fav-nudge-btn" title="เลื่อนไปข้างหน้า" aria-label="เลื่อนอุปกรณ์ไปข้างหน้า" ${idx === 0 ? 'disabled' : ''} onclick="event.stopPropagation(); window.appAPI.nudgeFavoriteItem('${devId}', -1)">
            <i class="ph-bold ph-caret-left"></i>
          </button>
          <button type="button" class="fav-nudge-btn" title="เลื่อนไปข้างหลัง" aria-label="เลื่อนอุปกรณ์ไปข้างหลัง" ${idx === totalCount - 1 ? 'disabled' : ''} onclick="event.stopPropagation(); window.appAPI.nudgeFavoriteItem('${devId}', 1)">
            <i class="ph-bold ph-caret-right"></i>
          </button>
        </div>
      </div>`;
    cardHtml = cardHtml.replace(/class="([^"]+)"/, 'class="$1 is-reordering' + alignClass + '" data-device-id="' + devId + '"');
    cardHtml = cardHtml.replace(/(<div[^>]*>)/, '$1' + reorderBar);
  } else {
    cardHtml = cardHtml.replace(/class="([^"]+)"/, 'class="$1' + alignClass + '" data-device-id="' + devId + '"');
  }
  return cardHtml;
}

  // --- PRODUCT LIST SCREEN ---
  let productListTrigger = null;
  const productListData = [
    { id: 'cam5pro', name: 'TrueX Smart Camera 5 PRO AI', desc: 'กล้อง 3K AI Tracking หมุน 360° ตรวจจับคน สัตว์ ยานพาหนะ', price: '฿2,490', img: 'assets/products/truex-camera-5-pro-ai.jpg', badge: 'ขายดี' },
    { id: 'bulb', name: 'TrueX Smart Light Bulb', desc: 'หลอดไฟอัจฉริยะ ปรับความสว่างและโทนสุมุม Control ผ่าน Wi-Fi', price: '฿590', img: 'assets/products/truex-smart-light-bulb.jpg', badge: '' },
    { id: 'irremote', name: 'TrueX IR Remote Hub', desc: 'รีโมทอินฟราเรดอัจฉริยะ สั่งงานแอร์ ทีวี พัดลม ด้วยแอปเดียว', price: '฿1,290', img: 'assets/products/truex-ir-remote.jpg', badge: '' },
    { id: 'cube', name: 'TrueX Smart Camera Cube QHD', desc: 'กล้อง 4MP QHD เลนส์มุมกว้าง 4mm เหมาะสำหรับทางเข้า', price: '฿1,690', img: 'assets/products/device-camera-cube.png', badge: '' },
    { id: '5pro', name: 'TrueX Smart Camera 5 PRO', desc: 'กล้อง 3K สอง_band เชื่อมต่อ Wi-Fi 5GHz พร้อม AI Detection', price: '฿2,190', img: 'assets/products/device-camera-5pro.png', badge: '' },
    { id: 'solar', name: 'TrueX Outdoor 4G Solar Camera', desc: 'กล้องกลางแจ้ง 4G Solar Cell กันน้ำ IP65 ไม่ต้องเดินสาย', price: '฿3,490', img: 'assets/products/cctv-solar.png', badge: 'ใหม่' },
    { id: 'sensor1', name: 'TrueX Door/Window Sensor', desc: 'เซนเซอร์ประตู/หน้าต่าง เชื่อมต่อ Zigbee แจ้งเตือนเมื่อเปิด', price: '฿490', img: 'assets/products/door-sensor1.png', badge: '' },
    { id: 'smoke', name: 'TrueX Smoke Detector', desc: 'เครื่องตรวจจับควันอัจฉริยะ แจ้งเตือนผ่านแอปเมื่อตรวจพบควัน', price: '฿790', img: 'assets/products/smoke-detect.png', badge: '' }
  ];
  function openProductList(isBack = false) {
    const screen = document.getElementById('productListScreen');
    const body = document.getElementById('productListBody');
    if (!screen || !body) return;
    if (!isBack) {
      productListTrigger = document.activeElement;
      navPushScreen('productListScreen', (a, b) => openProductList(b), closeProductListDirect);
    }
    body.innerHTML = `<div class="product-list-grid">${productListData.map(p => `
      <div class="product-list-card" role="button" tabindex="0" aria-label="ดูสินค้า ${p.name}">
        <div class="product-list-img-wrap">
          <img src="${p.img}" alt="${p.name}" />
          ${p.badge ? `<span class="product-list-badge">${p.badge}</span>` : ''}
        </div>
        <div class="product-list-info">
          <div class="product-list-name">${p.name}</div>
          <div class="product-list-desc">${p.desc}</div>
          <div class="product-list-price">${p.price}</div>
        </div>
      </div>
    `).join('')}</div>`;
    body.querySelectorAll('.product-list-card').forEach(card => {
      card.addEventListener('click', () => showToast('เปิดดูรายละเอียดสินค้า (Mockup)', 'info'));
      card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showToast('เปิดดูรายละเอียดสินค้า (Mockup)', 'info'); } });
    });
    screen.hidden = false;
    document.getElementById('closeProductListBtn')?.focus({ preventScroll: true });
  }
  function closeProductListDirect(callback) {
    closeScreenAnimated('productListScreen', () => {
      productListTrigger?.focus();
      productListTrigger = null;
      if (callback) callback();
    });
  }
  function closeProductList() {
    const prev = navPopScreen('productListScreen');
    closeProductListDirect(() => {
      if (prev && typeof prev.openFn === 'function') {
        prev.openFn(prev.arg, true);
      }
    });
  }

  // --- ENERGY DETAIL SCREEN ---
  let energyDetailTrigger = null;

  function setEnergyHorizon(horizon) {
    state.energy.activeHorizon = horizon;
    openEnergyDetail(true);
  }

  function openEnergyDetail(isBack = false) {
    const screen = document.getElementById('energyDetailScreen');
    const body = document.getElementById('energyDetailBody');
    if (!screen || !body) return;
    if (!isBack) {
      energyDetailTrigger = document.activeElement;
      navPushScreen('energyDetailScreen', (a, b) => openEnergyDetail(b), closeEnergyDetailDirect);
    }
    const m = state.energy.multiplier;
    const horizon = state.energy.activeHorizon || 'daily';

    let chartData = [];
    let chartLabels = [];
    let heroMainLabel = 'วันนี้';
    let heroMainVal = +(state.energy.daily[state.energy.daily.length - 1] * m).toFixed(1);
    let avgLabel = 'เฉลี่ย/วัน';
    let avgVal = (state.energy.daily.map(v => v * m).reduce((a, b) => a + b, 0) / state.energy.daily.length).toFixed(1);

    if (horizon === 'daily') {
      chartData = state.energy.daily.map(val => +(val * m).toFixed(1));
      chartLabels = ['จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.', 'อาทิตย์'];
      heroMainLabel = 'วันนี้';
      heroMainVal = chartData[chartData.length - 1];
      avgLabel = 'เฉลี่ย/วัน';
      avgVal = (chartData.reduce((a, b) => a + b, 0) / chartData.length).toFixed(1);
    } else if (horizon === 'weekly') {
      chartData = state.energy.weekly.map(val => +(val * m).toFixed(1));
      chartLabels = ['สัปดาห์ 1', 'สัปดาห์ 2', 'สัปดาห์ 3', 'สัปดาห์ 4'];
      heroMainLabel = 'สัปดาห์นี้';
      heroMainVal = chartData[chartData.length - 1];
      avgLabel = 'เฉลี่ย/สัปดาห์';
      avgVal = (chartData.reduce((a, b) => a + b, 0) / chartData.length).toFixed(1);
    } else if (horizon === 'monthly') {
      chartData = state.energy.monthly.map(val => Math.round(val * m));
      chartLabels = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.'];
      heroMainLabel = 'เดือนนี้ (ส.ค.)';
      heroMainVal = chartData[chartData.length - 1];
      avgLabel = 'เฉลี่ย/เดือน';
      avgVal = Math.round(chartData.reduce((a, b) => a + b, 0) / chartData.length);
    }

    const e = {
      today: heroMainVal,
      month: Math.round(state.energy.baseMonth * m),
      cost: Math.round(state.energy.baseCost * m)
    };

    const maxVal = Math.max(...chartData);
    const barHeight = (val) => Math.max(12, Math.round((val / maxVal) * 100));

    // Room energy breakdown calculation
    const roomLiving = Math.round(e.month * 0.62);
    const roomBed = Math.round(e.month * 0.23);
    const roomHallway = Math.round(e.month * 0.15);

    body.innerHTML = `
      <div class="energy-detail">
        <!-- Hero Energy Summary -->
        <div class="energy-hero-card">
          <div class="energy-hero-top">
            <div class="energy-hero-label">${heroMainLabel}</div>
            <div class="energy-hero-value">${e.today}<span> kWh</span></div>
            <div class="energy-hero-sub">≈ ฿${e.cost.toLocaleString()} / เดือน</div>
          </div>
          <div class="energy-hero-stats">
            <div class="energy-stat">
              <span class="energy-stat-val">${e.month}</span>
              <span class="energy-stat-label">รวมเดือนนี้ (kWh)</span>
            </div>
            <div class="energy-stat-divider"></div>
            <div class="energy-stat">
              <span class="energy-stat-val">${avgVal}</span>
              <span class="energy-stat-label">${avgLabel}</span>
            </div>
            <div class="energy-stat-divider"></div>
            <div class="energy-stat">
              <span class="energy-stat-val energy-saving">-8%</span>
              <span class="energy-stat-label">เทียบเดือนก่อน</span>
            </div>
          </div>
        </div>

        <!-- Time Horizon Tabs & Chart -->
        <div class="energy-section">
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <div class="energy-section-title">สถิติการใช้ไฟฟ้า</div>
            <div class="energy-horizon-tabs">
              <button type="button" class="energy-tab-btn ${horizon === 'daily' ? 'active' : ''}" onclick="window.appAPI.setEnergyHorizon('daily')">7 วัน</button>
              <button type="button" class="energy-tab-btn ${horizon === 'weekly' ? 'active' : ''}" onclick="window.appAPI.setEnergyHorizon('weekly')">4 สัปดาห์</button>
              <button type="button" class="energy-tab-btn ${horizon === 'monthly' ? 'active' : ''}" onclick="window.appAPI.setEnergyHorizon('monthly')">รายเดือน</button>
            </div>
          </div>
          <div class="energy-chart">
            ${chartData.map((val, i) => `
              <div class="energy-bar-col">
                <div class="energy-bar-wrap">
                  <div class="energy-bar" style="height: ${barHeight(val)}%" aria-label="${val} kWh"></div>
                </div>
                <div class="energy-bar-label">${chartLabels[i]}</div>
                <div class="energy-bar-val">${val}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Time of Use (TOU) & Peak Hour Analytics -->
        <div class="energy-section">
          <div class="energy-section-title">วิเคราะห์ช่วงเวลาใช้ไฟฟ้า (TOU Rate)</div>
          <div class="energy-tou-card">
            <div class="energy-tou-header">
              <span class="energy-tou-title"><i class="ph-bold ph-lightning"></i> สัดส่วน Peak / Off-Peak</span>
              <span class="energy-tou-badge"><i class="ph-bold ph-trend-up"></i> สูงสุดช่วงค่ำ</span>
            </div>
            <div class="energy-tou-bar">
              <div class="energy-tou-bar-peak" style="width: 68%;" title="On-Peak 68%"></div>
              <div class="energy-tou-bar-offpeak" style="width: 32%;" title="Off-Peak 32%"></div>
            </div>
            <div class="energy-tou-legend">
              <div class="energy-tou-legend-item">
                <div class="energy-tou-dot" style="background: var(--app-brand);"></div>
                <span>On-Peak 09:00-22:00 (68%)</span>
              </div>
              <div class="energy-tou-legend-item">
                <div class="energy-tou-dot" style="background: #10b981;"></div>
                <span>Off-Peak (32%)</span>
              </div>
            </div>
            <div class="energy-peak-callout">
              <i class="ph-bold ph-clock-countdown" style="font-size: 16px; flex-shrink: 0;"></i>
              <div><strong>ช่วงใช้ไฟสูงสุด:</strong> 19:30 - 21:45 น. (เครื่องปรับอากาศ + โซนรับแขก)</div>
            </div>
          </div>
        </div>

        <!-- Room-Level Energy Breakdown -->
        <div class="energy-section">
          <div class="energy-section-title">สัดส่วนการใช้พลังงานแยกตามห้อง</div>
          <div class="energy-room-bars">
            <div class="energy-room-bar-row">
              <div class="energy-room-bar-head">
                <strong><i class="ph-bold ph-armchair" style="color: var(--truex-orange);"></i> ห้องรับแขก</strong>
                <span>62% • ${roomLiving} kWh</span>
              </div>
              <div class="energy-room-bar-track">
                <div class="energy-room-bar-fill" style="width: 62%; background: linear-gradient(90deg, var(--app-brand), var(--truex-orange));"></div>
              </div>
            </div>

            <div class="energy-room-bar-row">
              <div class="energy-room-bar-head">
                <strong><i class="ph-bold ph-bed" style="color: #60a5fa;"></i> ห้องนอน</strong>
                <span>23% • ${roomBed} kWh</span>
              </div>
              <div class="energy-room-bar-track">
                <div class="energy-room-bar-fill" style="width: 23%; background: #3b82f6;"></div>
              </div>
            </div>

            <div class="energy-room-bar-row">
              <div class="energy-room-bar-head">
                <strong><i class="ph-bold ph-door" style="color: #a855f7;"></i> ทางเข้าหน้าบ้าน</strong>
                <span>15% • ${roomHallway} kWh</span>
              </div>
              <div class="energy-room-bar-track">
                <div class="energy-room-bar-fill" style="width: 15%; background: #a855f7;"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Category Breakdown -->
        <div class="energy-section">
          <div class="energy-section-title">สัดส่วนตามประเภทอุปกรณ์</div>
          <div class="energy-breakdown-list">
            <div class="energy-breakdown-item">
              <div class="energy-breakdown-dot" style="background: var(--app-brand)"></div>
              <span class="energy-breakdown-name">เครื่องปรับอากาศ</span>
              <span class="energy-breakdown-pct">62%</span>
              <span class="energy-breakdown-val">${Math.round(e.month * 0.62)} kWh</span>
            </div>
            <div class="energy-breakdown-item">
              <div class="energy-breakdown-dot" style="background: var(--truex-orange)"></div>
              <span class="energy-breakdown-name">ไฟส่องสว่าง</span>
              <span class="energy-breakdown-pct">18%</span>
              <span class="energy-breakdown-val">${Math.round(e.month * 0.18)} kWh</span>
            </div>
            <div class="energy-breakdown-item">
              <div class="energy-breakdown-dot energy-dot-camera"></div>
              <span class="energy-breakdown-name">กล้องวงจรปิด</span>
              <span class="energy-breakdown-pct">12%</span>
              <span class="energy-breakdown-val">${Math.round(e.month * 0.12)} kWh</span>
            </div>
            <div class="energy-breakdown-item">
              <div class="energy-breakdown-dot energy-dot-other"></div>
              <span class="energy-breakdown-name">อื่นๆ</span>
              <span class="energy-breakdown-pct">8%</span>
              <span class="energy-breakdown-val">${Math.round(e.month * 0.08)} kWh</span>
            </div>
          </div>
        </div>

        <!-- Energy Saving Tips -->
        <div class="energy-section">
          <div class="energy-section-title">ประหยัดพลังงานได้อย่างไร</div>
          <div class="energy-tips">
            <div class="energy-tip-card">
              <i class="ph-bold ph-moon-stars"></i>
              <div style="flex: 1;">
                <strong>โหมดเข้านอน</strong>
                <span>ปิดไฟและปรับอุณหภูมิแอร์ 25°C อัตโนมัติ ประหยัดได้ ~15%</span>
              </div>
            </div>
            <div class="energy-tip-card">
              <i class="ph-bold ph-sign-out"></i>
              <div style="flex: 1;">
                <strong>โหมดออกจากบ้าน</strong>
                <span>ปิดอุปกรณ์ทั้งหมดเมื่อไม่อยู่บ้าน ประหยัดได้ ~20%</span>
              </div>
            </div>
          </div>
        </div>

        <!-- ROI Card -->
        <div class="energy-section">
          <div class="energy-section-title">ประหยัดได้มากขึ้นด้วย TrueX</div>
          <div class="energy-roi-card">
            <div class="energy-roi-header">
              <i class="ph-bold ph-piggy-bank"></i>
              <span>คำนวณผลประหยัด</span>
            </div>
            <div class="energy-roi-items">
              <div class="energy-roi-item">
                <span class="energy-roi-label">โหมดเข้านอนอัตโนมัติ</span>
                <span class="energy-roi-save">ประหยัด ~15%</span>
                <span class="energy-roi-baht">≈ ฿172/เดือน</span>
              </div>
              <div class="energy-roi-item">
                <span class="energy-roi-label">โหมดออกจากบ้าน</span>
                <span class="energy-roi-save">ประหยัด ~20%</span>
                <span class="energy-roi-baht">≈ ฿229/เดือน</span>
              </div>
              <div class="energy-roi-item total">
                <span class="energy-roi-label">รวมประหยัดสูงสุด</span>
                <span class="energy-roi-baht">≈ ฿401/เดือน</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Download Monthly Report -->
        <button type="button" class="energy-download-btn" onclick="showToast('ดาวน์โหลดรายงานสรุปการใช้พลังงานประจำเดือนสิงหาคม (PDF) สำเร็จ', 'success')">
          <i class="ph-bold ph-file-pdf" style="font-size: 18px; color: var(--app-brand);"></i>
          <span>ดาวน์โหลดรายงานสรุปประจำเดือน (PDF)</span>
        </button>

        <!-- Recommended Products -->
        <div class="energy-section">
          <div class="energy-section-title">สินค้าที่ช่วยประหยัดพลังงาน</div>
          <div class="energy-product-recommend">
            <button class="energy-product-card" type="button" onclick="window.appAPI.openProductList();">
              <img src="assets/products/truex-ir-remote.jpg" alt="TrueX IR Remote Hub" />
              <div class="energy-product-info">
                <div class="energy-product-name">TrueX IR Remote Hub</div>
                <div class="energy-product-desc">สั่งปิดแอร์-ทีวีอัตโนมัติ ช่วยประหยัดไฟ</div>
                <div class="energy-product-price">฿1,290</div>
              </div>
            </button>
            <button class="energy-product-card" type="button" onclick="window.appAPI.openProductList();">
              <img src="assets/products/truex-smart-light-bulb.jpg" alt="TrueX Smart Light Bulb" />
              <div class="energy-product-info">
                <div class="energy-product-name">TrueX Smart Light Bulb</div>
                <div class="energy-product-desc">หรี่ไฟอัตโนมัติเมื่อไม่มีคน ประหยัดได้ 40%</div>
                <div class="energy-product-price">฿590</div>
              </div>
            </button>
          </div>
        </div>
      </div>
    `;
    screen.hidden = false;
    document.getElementById('closeEnergyDetailBtn')?.focus({ preventScroll: true });
  }
  function closeEnergyDetailDirect(callback) {
    closeScreenAnimated('energyDetailScreen', () => {
      energyDetailTrigger?.focus();
      energyDetailTrigger = null;
      if (callback) callback();
    });
  }
  function closeEnergyDetail() {
    const prev = navPopScreen('energyDetailScreen');
    closeEnergyDetailDirect(() => {
      if (prev && typeof prev.openFn === 'function') {
        prev.openFn(prev.arg, true);
      }
    });
  }

  // --- APP SETTINGS SCREEN ---
  let settingsScreenTrigger = null;
  function renderSettings() {
    const body = document.getElementById('settingsBody');
    if (!body) return;
    const p = state.notificationPrefs;
    const notifToggle = (key, label, detail) => `
      <label class="global-menu-preference-row">
        <span class="global-menu-preference-label"><i class="ph-bold ${key === 'master' ? 'ph-bell' : key === 'security' ? 'ph-shield-check' : key === 'devices' ? 'ph-devices' : 'ph-gift'}"></i> ${label}</span>
        <button type="button" class="global-menu-theme-toggle${p[key] ? ' active' : ''}" data-settings-toggle="${key}" role="switch" aria-checked="${p[key]}" aria-label="${label}"><span></span></button>
      </label>`;
    const actionRow = (icon, label, detail, actionName) => `
      <button class="global-menu-action" type="button" data-settings-action="${actionName}">
        <i class="ph-bold ${icon}"></i>
        <span class="global-menu-action-copy"><span>${label}</span>${detail ? `<small>${detail}</small>` : ''}</span>
        <i class="ph-bold ph-caret-right"></i>
      </button>`;
    body.innerHTML = `
      <div class="energy-detail">
        <div class="energy-section">
          <div class="energy-section-title">การแจ้งเตือน</div>
          <div class="global-menu-card global-menu-preferences">
            ${notifToggle('master', 'รับการแจ้งเตือนทั้งหมด', '')}
            ${notifToggle('security', 'ความปลอดภัย', '')}
            ${notifToggle('devices', 'อุปกรณ์ในบ้าน', '')}
            ${notifToggle('services', 'บริการและสิทธิพิเศษ', '')}
          </div>
        </div>
        <div class="energy-section">
          <div class="energy-section-title">บ้านของฉัน</div>
          <div class="global-menu-card">
            ${actionRow('ph-house-line', state.homeName, 'สมาชิก 3 คน • อุปกรณ์ 9 ตัว', 'home')}
            ${actionRow('ph-user-plus', 'เชิญสมาชิกใหม่', 'แชร์การควบคุมบ้านให้ครอบครัว', 'invite')}
          </div>
        </div>
        <div class="energy-section">
          <div class="energy-section-title">หน้าจอแอป</div>
          <div class="global-menu-card global-menu-preferences">
            <div class="global-menu-preference-row">
              <span class="global-menu-preference-label"><i class="ph-bold ph-translate"></i> ภาษา</span>
              <div class="global-menu-language-switch" role="group" aria-label="เลือกภาษา">
                <button type="button" class="global-menu-language-btn${state.language === 'th' ? ' active' : ''}" data-settings-language="th" aria-pressed="${state.language === 'th'}">ไทย</button>
                <button type="button" class="global-menu-language-btn${state.language === 'en' ? ' active' : ''}" data-settings-language="en" aria-pressed="${state.language === 'en'}">English</button>
              </div>
            </div>
            <div class="global-menu-preference-row">
              <span class="global-menu-preference-label"><i class="ph-bold ${state.theme === 'dark' ? 'ph-moon' : 'ph-sun'}"></i> ธีม</span>
              <div class="global-menu-language-switch" role="group" aria-label="เลือกธีม">
                <button type="button" class="global-menu-language-btn${state.theme === 'light' ? ' active' : ''}" data-settings-theme="light" aria-pressed="${state.theme === 'light'}">สว่าง</button>
                <button type="button" class="global-menu-language-btn${state.theme === 'dark' ? ' active' : ''}" data-settings-theme="dark" aria-pressed="${state.theme === 'dark'}">มืด</button>
              </div>
            </div>
          </div>
        </div>
        <div class="energy-section">
          <div class="energy-section-title">เกี่ยวกับ</div>
          <div class="global-menu-card">
            ${actionRow('ph-question', 'ศูนย์ช่วยเหลือ TrueX', 'คู่มือและคำถามที่พบบ่อย', 'help')}
          </div>
        </div>
      </div>`;
  }

  function openSettingsScreen(isBack = false) {
    const screen = document.getElementById('settingsScreen');
    if (!screen) return;
    if (!isBack) {
      settingsScreenTrigger = document.activeElement;
      navPushScreen('settingsScreen', (a, b) => openSettingsScreen(b), closeSettingsScreenDirect);
    }
    renderSettings();
    screen.hidden = false;
    document.getElementById('closeSettingsBtn')?.focus({ preventScroll: true });
  }

  function closeSettingsScreenDirect(callback) {
    closeScreenAnimated('settingsScreen', () => {
      settingsScreenTrigger?.focus();
      settingsScreenTrigger = null;
      if (callback) callback();
    });
  }

  function closeSettingsScreen() {
    const prev = navPopScreen('settingsScreen');
    closeSettingsScreenDirect(() => {
      if (prev && typeof prev.openFn === 'function') {
        prev.openFn(prev.arg, true);
      }
    });
  }

  // --- CONSENT MANAGEMENT SCREEN (ความเป็นส่วนตัว + ข้อเสนอภายนอก) ---
  let consentScreenTrigger = null;

  function renderConsent() {
    const body = document.getElementById('consentBody');
    if (!body) return;
    const c = state.consentPrefs;
    const consentToggle = (key, label, detail) => `
      <label class="global-menu-preference-row">
        <span class="global-menu-preference-copy">
          <span class="global-menu-preference-label">${label}</span>
          <small>${detail}</small>
        </span>
        <button type="button" class="global-menu-theme-toggle${c[key] ? ' active' : ''}" data-consent-toggle="${key}" role="switch" aria-checked="${c[key]}" aria-label="${label}"><span></span></button>
      </label>`;
    body.innerHTML = `
      <div class="energy-detail">
        <div class="consent-hero">
          <i class="ph-bold ph-shield-check"></i>
          <p>คุณเป็นผู้กำหนดว่าจะแชร์ข้อมูลใดกับ TrueX และพันธมิตรภายนอก เปลี่ยนแปลงได้ทุกเมื่อ และมีผลทันทีที่บันทึก</p>
        </div>
        <div class="energy-section">
          <div class="energy-section-title">ความยินยอมด้านความเป็นส่วนตัว</div>
          <div class="global-menu-card global-menu-preferences">
            ${consentToggle('usageInsight', 'แบ่งปันข้อมูลการใช้งานเพื่อพัฒนาบริการ', 'ใช้สถิติแบบไม่ระบุตัวตนในการปรับปรุงแอปและอุปกรณ์')}
            ${consentToggle('personalization', 'ปรับแต่งประสบการณ์เฉพาะคุณ', 'แสดงคำแนะนำและฟีเจอร์ที่เหมาะกับการใช้งานของคุณ')}
          </div>
        </div>
        <div class="energy-section">
          <div class="energy-section-title">ข้อเสนอภายนอก</div>
          <div class="global-menu-card global-menu-preferences">
            ${consentToggle('partnerOffers', 'รับข้อเสนอจากพันธมิตรภายนอก', 'ส่วนลดและแพ็กเกจจากพันธมิตรที่ร่วมงานกับ TrueX')}
            ${consentToggle('marketingChannels', 'รับข้อมูลการตลาดผ่านช่องทางต่าง ๆ', 'อีเมล SMS และการแจ้งเตือนในแอป')}
          </div>
        </div>
        <div class="energy-section">
          <div class="global-menu-card">
            <div class="consent-note">การถอนความยินยอมจะหยุดการเก็บและใช้ข้อมูลในส่วนที่เกี่ยวข้องภายใน 30 วัน ตามนโยบายความเป็นส่วนตัวของ TrueX</div>
          </div>
        </div>
      </div>`;
  }

  function setConsentPref(key, value) {
    if (!(key in state.consentPrefs)) return;
    state.consentPrefs[key] = value;
    renderConsent();
    showToast('บันทึกความยินยอมของคุณแล้ว', 'info');
  }

  function openConsentScreen(isBack = false) {
    const screen = document.getElementById('consentScreen');
    if (!screen) return;
    closeGlobalMenuDirect();
    if (!isBack) {
      consentScreenTrigger = document.activeElement;
      navPushScreen('consentScreen', (a, b) => openConsentScreen(b), closeConsentScreenDirect);
    }
    renderConsent();
    screen.hidden = false;
    document.getElementById('closeConsentBtn')?.focus({ preventScroll: true });
  }

  function closeConsentScreenDirect(callback) {
    closeScreenAnimated('consentScreen', () => {
      consentScreenTrigger?.focus();
      consentScreenTrigger = null;
      if (callback) callback();
    });
  }

  function closeConsentScreen() {
    const prev = navPopScreen('consentScreen');
    closeConsentScreenDirect(() => {
      if (prev && typeof prev.openFn === 'function') {
        prev.openFn(prev.arg, true);
      }
    });
  }

  const trapConsentFocus = createFocusTrap('consentScreen', closeConsentScreen);

  function setNotificationPref(key, value) {
    if (!(key in state.notificationPrefs)) return;
    state.notificationPrefs[key] = value;
    if (key === 'master' && !value) {
      state.notificationPrefs.security = false;
      state.notificationPrefs.devices = false;
      state.notificationPrefs.services = false;
    }
    renderSettings();
    renderNotifications();
    showToast(`ปรับการตั้งค่าการแจ้งเตือนแล้ว`, 'info');
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // บัญชีทรูเอ็กซ์: เเปิด 6 หลักแรก แล้วปิดท้ายด้วย xxx (กด eye เพื่อเต็ม)
  function maskTruexAccount() {
    const raw = String(state.profile.truexAccount || '');
    return raw.length > 6 ? `${raw.slice(0, 6)}xxx` : 'xxx';
  }

  // บัญชีไอดี (อีเมล): เเปิด 2 ตัวอักษรเเรกของส่วน local เเละ host หนึ่งตัว ที่เหลือเป็น xxx
  function maskLoginId() {
    const raw = String(state.profile.loginId || '');
    const at = raw.indexOf('@');
    if (at === -1) return 'xxx';
    const local = raw.slice(0, at);
    const domain = raw.slice(at + 1);
    const dot = domain.lastIndexOf('.');
    const host = dot > 0 ? domain.slice(0, dot) : domain;
    const tld = dot > 0 ? domain.slice(dot) : '';
    return `${local.slice(0, 2)}xxx@${host.slice(0, 1)}xxx${tld}`;
  }

  function saveProfile() {
    try {
      localStorage.setItem('truex_profile', JSON.stringify({
        displayName: state.profile.displayName,
        avatar: state.profile.avatar
      }));
    } catch (e) { /* storage full / disabled — ค่ายังอยู่ใน session */ }
  }

  // ผูก interaction ของการ์ดโปรไฟล์ในแฮมเบอร์เกอร์: แก้ชื่อ, อัปโหลดรูป, เปิด-ปิด eye รหัสบัญชี
  function bindProfileCard() {
    const nameBtn = document.getElementById('drawerProfileNameBtn');
    if (nameBtn) nameBtn.addEventListener('click', startProfileNameEdit);

    const fileInput = document.getElementById('drawerAvatarInput');
    document.getElementById('drawerAvatarEditBtn')?.addEventListener('click', () => fileInput?.click());
    fileInput?.addEventListener('change', () => {
      const file = fileInput.files && fileInput.files[0];
      if (file) readProfileAvatar(file);
      fileInput.value = '';
    });

    document.querySelectorAll('#globalMenuContent [data-id-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.idToggle;
        const row = btn.closest('.drawer-profile-id-row');
        const value = row?.querySelector('[data-id-value]');
        if (!row || !value) return;
        const revealed = !row.classList.contains('is-revealed');
        row.classList.toggle('is-revealed', revealed);
        value.textContent = revealed
          ? (key === 'account' ? state.profile.truexAccount : state.profile.loginId)
          : (key === 'account' ? maskTruexAccount() : maskLoginId());
        btn.setAttribute('aria-pressed', String(revealed));
        btn.setAttribute('aria-label', `${revealed ? 'ซ่อน' : 'แสดง'}${key === 'account' ? 'บัญชีทรูเอ็กซ์' : 'บัญชีทรูไอดี'}`);
        const icon = btn.querySelector('i');
        if (icon) icon.className = `ph-bold ${revealed ? 'ph-eye-slash' : 'ph-eye'}`;
      });
    });
  }

  function startProfileNameEdit() {
    const btn = document.getElementById('drawerProfileNameBtn');
    const meta = btn?.parentElement;
    if (!btn || !meta || meta.querySelector('.drawer-profile-name-input')) return;

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'drawer-profile-name-input';
    input.maxLength = 24;
    input.value = state.profile.displayName;
    input.setAttribute('aria-label', 'ชื่อโปรไฟล์');
    input.placeholder = 'ตั้งชื่อโปรไฟล์';
    btn.hidden = true;
    meta.insertBefore(input, btn);
    input.focus();
    input.select();

    let finished = false;
    const finish = (save) => {
      if (finished) return;
      finished = true;
      if (save) {
        const next = input.value.trim();
        if (next) state.profile.displayName = next;
        saveProfile();
        showToast('บันทึกชื่อโปรไฟล์แล้ว', 'success');
      }
      renderGlobalMenu();
    };

    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') { event.preventDefault(); finish(true); }
      else if (event.key === 'Escape') { event.preventDefault(); finish(false); }
    });
    input.addEventListener('blur', () => finish(true));
  }

  function readProfileAvatar(file) {
    if (!file.type.startsWith('image/')) {
      showToast('กรุณาเลือกไฟล์รูปภาพเท่านั้น', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        // ย่อเหลือ 160×160 ก่อนเก็บลง localStorage เพื่อไม่ให้ชนโควตา
        const size = 160;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const side = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
        state.profile.avatar = canvas.toDataURL('image/jpeg', 0.85);
        saveProfile();
        renderGlobalMenu();
        showToast('อัปเดตรูปโปรไฟล์แล้ว', 'success');
      };
      img.onerror = () => showToast('ไม่สามารถอ่านไฟล์รูปภาพได้', 'warning');
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function renderGlobalMenu() {
    const content = document.getElementById('globalMenuContent');
    if (!content) return;

    const action = (icon, label, options = {}) => {
      const { detail = '', actionName = '', tab = '', isGated = false, isDestructive = false } = options;
      const contentMarkup = `<span class="global-menu-action-copy"><span>${label}</span>${detail ? `<small>${detail}</small>` : ''}</span>`;
      return `<button class="global-menu-action${isDestructive ? ' text-destructive' : ''}${isGated ? ' is-gated' : ''}" type="button"${actionName ? ` data-menu-action="${actionName}"` : ''}${tab ? ` data-menu-tab="${tab}"` : ''}><i class="ph-bold ${icon}"></i>${contentMarkup}${isGated ? '<i class="ph-bold ph-lock-key menu-action-lock"></i>' : '<i class="ph-bold ph-caret-right"></i>'}</button>`;
    };

    if (!state.isLoggedIn) {
      content.innerHTML = `
        <div class="drawer-guest-card">
          <div class="drawer-guest-top">
            <div class="drawer-guest-avatar">
              <i class="ph-bold ph-user"></i>
            </div>
            <div class="drawer-guest-meta">
              <div class="drawer-guest-name">ผู้เยี่ยมชม (Guest)</div>
              <div class="drawer-guest-sub">เข้าสู่ระบบ TrueID เพื่อเริ่มใช้งานและควบคุมบ้าน</div>
            </div>
          </div>
          <button type="button" class="drawer-guest-login-btn" data-menu-action="login-trueid">
            <i class="ph-bold ph-sign-in"></i>
            <span>เข้าสู่ระบบด้วย TrueID</span>
          </button>
        </div>

        <div class="global-menu-group">
          <p class="global-menu-section-label">สำรวจ TrueX</p>
          <div class="global-menu-card">
            ${action('ph-puzzle-piece', 'บริการเสริมและโซลูชัน', { tab: 'addons', detail: 'แพ็กเกจ TrueX Solutions และ AI Care' })}
            ${action('ph-question', 'ศูนย์ช่วยเหลือ TrueX', { actionName: 'help-center', detail: 'คู่มือและคำถามที่พบบ่อย' })}
            ${action('ph-gear-six', 'การตั้งค่า', { actionName: 'open-settings', detail: 'การแจ้งเตือน บ้าน หน้าจอ และภาษา' })}
          </div>
        </div>

        <div class="global-menu-group">
          <p class="global-menu-section-label">ฟีเจอร์สำหรับสมาชิก</p>
          <div class="global-menu-card">
            ${action('ph-house-line', 'จัดการบ้านและสมาชิก', { actionName: 'guest-manage-home', isGated: true, detail: 'เข้าสู่ระบบ TrueID เพื่อจัดการบ้าน' })}
            ${action('ph-plus-circle', 'เพิ่มอุปกรณ์ใหม่', { actionName: 'guest-add-device', isGated: true, detail: 'เข้าสู่ระบบ TrueID เพื่อเชื่อมต่ออุปกรณ์' })}
          </div>
        </div>

        <div class="drawer-version-info">
          <div class="drawer-version-text">TrueX Smart Living v1.0.0</div>
          <div class="drawer-version-sub">Build 2026.08 • Prototype</div>
        </div>
      `;
      return;
    }

    const profile = state.profile;
    content.innerHTML = `
      <div class="drawer-profile-card">
        <div class="drawer-avatar-wrap">
          <div class="drawer-avatar">
            ${profile.avatar ? `<img src="${profile.avatar}" alt="รูปโปรไฟล์" />` : '<i class="ph-bold ph-user"></i>'}
          </div>
          <button type="button" class="drawer-avatar-edit" id="drawerAvatarEditBtn" aria-label="อัปโหลดหรือเปลี่ยนรูปโปรไฟล์">
            <i class="ph-bold ph-camera"></i>
          </button>
          <input type="file" id="drawerAvatarInput" accept="image/png,image/jpeg,image/webp,image/gif" hidden>
        </div>
        <div class="drawer-profile-meta">
          <button type="button" class="drawer-profile-name" id="drawerProfileNameBtn" title="แตะเพื่อแก้ไขชื่อโปรไฟล์">
            <span class="drawer-profile-name-text">${escapeHtml(profile.displayName)}</span>
            <i class="ph-bold ph-pencil-simple"></i>
          </button>
        </div>
        <div class="drawer-profile-ids">
            <div class="drawer-profile-id-row" data-id-row="account">
              <span class="drawer-profile-id-label">บัญชีทรูเอ็กซ์</span>
              <span class="drawer-profile-id-value" data-id-value="account">${maskTruexAccount()}</span>
              <button type="button" class="drawer-id-eye" data-id-toggle="account" aria-label="แสดงบัญชีทรูเอ็กซ์" aria-pressed="false"><i class="ph-bold ph-eye"></i></button>
            </div>
            <div class="drawer-profile-id-row" data-id-row="login">
              <span class="drawer-profile-id-label">บัญชีทรูไอดี</span>
              <span class="drawer-profile-id-value" data-id-value="login">${maskLoginId()}</span>
              <button type="button" class="drawer-id-eye" data-id-toggle="login" aria-label="แสดงบัญชีทรูไอดี" aria-pressed="false"><i class="ph-bold ph-eye"></i></button>
            </div>
        </div>
      </div>

      <div class="global-menu-group">
        <p class="global-menu-section-label">บ้านของคุณ</p>
        <div class="global-menu-card">
          ${action('ph-house-line', 'จัดการบ้านและสมาชิก', { actionName: 'open-home-selector', detail: `${state.homeName} • สมาชิก 3 คน` })}
          ${action('ph-receipt', 'การสมัครของฉัน', { actionName: 'subscription', detail: 'บริการดิจิทัลและประวัติการชำระเงิน' })}
        </div>
      </div>

      <div class="global-menu-group">
        <p class="global-menu-section-label">การตั้งค่า</p>
        <div class="global-menu-card">
          ${action('ph-gear-six', 'การตั้งค่าแอป', { actionName: 'open-settings', detail: 'การแจ้งเตือน บ้าน หน้าจอ และภาษา' })}
          ${action('ph-shield-check', 'การจัดการการยินยอม', { actionName: 'consent-settings', detail: 'ความเป็นส่วนตัวและข้อเสนอภายนอก' })}
        </div>
      </div>

      <div class="global-menu-group">
        <p class="global-menu-section-label">จัดการบัญชี</p>
        <div class="global-menu-card">
          ${action('ph-question', 'ศูนย์ช่วยเหลือ TrueX', { actionName: 'help-center', detail: 'คู่มือและคำถามที่พบบ่อย' })}
          ${action('ph-sign-out', 'ออกจากระบบ', { actionName: 'logout', isDestructive: true, detail: 'สลับบัญชีหรือออกจากบ้านนี้' })}
        </div>
      </div>

      <div class="drawer-version-info">
        <div class="drawer-version-text">TrueX Smart Living v1.0.0</div>
        <div class="drawer-version-sub">Build 2026.08 • Prototype</div>
      </div>
    `;
    bindProfileCard();
  }

  function openGlobalMenu() {
    const modal = document.getElementById('globalMenu');
    if (!modal) return;
    globalMenuTrigger = document.activeElement;
    renderGlobalMenu();
    modal.classList.add('open');
    document.getElementById('menuButton')?.setAttribute('aria-expanded', 'true');
    document.getElementById('closeGlobalMenuBtn')?.focus();
  }

  function closeGlobalMenu() {
    closeModalAnimated('globalMenu', () => {
      document.getElementById('menuButton')?.setAttribute('aria-expanded', 'false');
      globalMenuTrigger?.focus();
      globalMenuTrigger = null;
    });
  }

  function closeGlobalMenuDirect() {
    const modal = document.getElementById('globalMenu');
    if (modal) modal.classList.remove('open', 'is-closing');
    document.getElementById('menuButton')?.setAttribute('aria-expanded', 'false');
    globalMenuTrigger = null;
  }

  function trapGlobalMenuFocus(event) {
    const modal = document.getElementById('globalMenu');
    if (!modal?.classList.contains('open')) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeGlobalMenu();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = [...modal.querySelectorAll('a, button, [tabindex]:not([tabindex="-1"])')]
      .filter((element) => !element.disabled && element.getClientRects().length > 0);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function openWidgetSettings() {
    const modal = document.getElementById('widgetSettingsModal');
    if (!modal) return;
    widgetSettingsTrigger = document.activeElement;
    renderWidgetSettings();
    modal.classList.add('open');
    modal.querySelector('.modal-sheet')?.addEventListener('animationend', () => {
      document.getElementById('closeWidgetSettingsBtn')?.focus({ preventScroll: true });
    }, { once: true });
  }

  function closeWidgetSettings() {
    closeModalAnimated('widgetSettingsModal', () => {
      widgetSettingsTrigger?.focus();
      widgetSettingsTrigger = null;
    });
  }

  function toggleHomeWidget(widgetId, shouldShow) {
    const visible = state.homeWidgets.visible;
    if (shouldShow && !visible.includes(widgetId)) {
      if (visible.length >= 4) {
        renderWidgetSettings();
        const input = document.querySelector(`.widget-setting-toggle[data-widget-id="${widgetId}"]`);
        if (input) input.checked = false;
        return;
      }
      visible.push(widgetId);
    } else if (!shouldShow) {
      state.homeWidgets.visible = visible.filter((id) => id !== widgetId);
    }
    try {
      localStorage.setItem('truex_widgets_visible', JSON.stringify(state.homeWidgets.visible));
    } catch (e) {}
    renderHomeWidgets();
  }

  const trapModalFocus = createFocusTrap('widgetSettingsModal', closeWidgetSettings, { useOpenClass: true });

  function openAddDevice() {
    const modal = document.getElementById('addDeviceModal');
    const form = document.getElementById('addDeviceForm');
    if (!modal || !form) return;

    addDeviceTrigger = document.activeElement;
    form.reset();
    document.getElementById('addDeviceType').value = 'light';
    document.getElementById('addDeviceName').value = 'ไฟดวงใหม่';
    document.getElementById('addDeviceRoom').value = 'ห้องรับแขก';
    selectPairingMethod('scan');
    modal.classList.add('open');
    lockScroll();
    modal.querySelector('.modal-sheet')?.addEventListener('animationend', () => {
      document.querySelector('.pairing-method[data-pairing="scan"]')?.focus({ preventScroll: true });
    }, { once: true });
  }

  function closeAddDevice(e) {
    if (e && e.target && e.target !== e.currentTarget && !e.target.closest('#closeAddDeviceBtn') && !e.target.closest('.modal-backdrop')) return;
    closeModalAnimated('addDeviceModal', () => {
      unlockScroll();
      addDeviceTrigger?.focus();
      addDeviceTrigger = null;
    });
  }

  const trapAddDeviceFocus = createFocusTrap('addDeviceModal', closeAddDevice, { useOpenClass: true });

  function selectPairingMethod(method) {
    const configs = {
      scan: {
        copy: 'สแกน QR บนกล่องหรือใต้ตัวอุปกรณ์ TrueX เพื่อเริ่มเชื่อมต่อ',
        note: 'โหมดสแกน: สแกนพบ TrueX Smart Light Bulb V2 พร้อมเพิ่มลงในบ้าน',
        noteIcon: 'ph-qr-code',
        submitText: 'ยืนยันและเพิ่มอุปกรณ์จาก QR',
        defaultType: 'light',
        defaultName: 'ไฟดวงใหม่ (QR)',
        showType: false
      },
      nearby: {
        copy: 'กำลังค้นหาอุปกรณ์ TrueX รอบตัวผ่าน Bluetooth / Wi-Fi โหมดจับคู่',
        note: 'โหมดค้นหา: ตรวจพบ TrueX Door Sensor #A48 ใกล้ตัว (สัญญาณ 98%)',
        noteIcon: 'ph-broadcast',
        submitText: 'เชื่อมต่อและเพิ่มอุปกรณ์ที่พบ',
        defaultType: 'sensor',
        defaultName: 'เซนเซอร์ประตูหน้าบ้าน',
        showType: false
      },
      manual: {
        copy: 'เลือกประเภทและระบุชื่ออุปกรณ์เพื่อเพิ่มลงในบ้านด้วยตนเอง',
        note: 'โหมดระบุเอง: เลือกประเภทและตั้งชื่อเพื่อเพิ่มอุปกรณ์สาธิต',
        noteIcon: 'ph-keyboard',
        submitText: 'เพิ่มอุปกรณ์',
        defaultType: 'light',
        defaultName: 'ไฟดวงใหม่',
        showType: true
      }
    };

    const cfg = configs[method];
    if (!cfg) return;

    document.querySelectorAll('.pairing-method').forEach((button) => {
      const selected = button.dataset.pairing === method;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });

    // Update instruction copy
    const copyEl = document.getElementById('pairingMethodCopy');
    if (copyEl) copyEl.textContent = cfg.copy;

    // Toggle dynamic UI panels
    document.querySelectorAll('.pairing-panel').forEach(panel => {
      panel.classList.toggle('active', panel.dataset.panel === method);
    });

    // Toggle Type selector visibility (Scan & Nearby auto-detect the type)
    const typeField = document.getElementById('fieldDeviceType');
    if (typeField) {
      typeField.style.display = cfg.showType ? 'flex' : 'none';
    }

    const typeSelect = document.getElementById('addDeviceType');
    if (typeSelect) {
      typeSelect.value = cfg.defaultType;
    }

    const nameInput = document.getElementById('addDeviceName');
    if (nameInput) {
      nameInput.value = cfg.defaultName;
    }

    // Update bottom note and submit button text
    const noteText = document.getElementById('pairingNoteText');
    const noteIcon = document.getElementById('pairingNoteIcon');
    const submitText = document.getElementById('addDeviceSubmitText');

    if (noteText) noteText.textContent = cfg.note;
    if (noteIcon) {
      noteIcon.className = `ph-bold ${cfg.noteIcon}`;
    }
    if (submitText) submitText.textContent = cfg.submitText;
  }

  function updateSuggestedDeviceName(type) {
    const input = document.getElementById('addDeviceName');
    if (!input) return;
    const names = {
      light: 'ไฟดวงใหม่',
      camera: 'กล้องตัวใหม่',
      sensor: 'เซนเซอร์ตัวใหม่',
      remote: 'รีโมทตัวใหม่'
    };
    input.value = names[type] || 'อุปกรณ์ TrueX';
  }

  function addDevice(type, name, room) {
    const id = `device-${Date.now()}`;
    const safeName = name.trim() || 'อุปกรณ์ TrueX';

    if (type === 'light') {
      state.lights[id] = { id, name: safeName, room, type: 'light', capabilities: ['light', 'power', 'brightness'], on: false, brightness: 60, colorTemp: 'Daylight' };
    } else if (type === 'sensor') {
      state.sensors[id] = { id, name: safeName, room, type: 'sensor', capabilities: ['security'], open: false, battery: 100 };
    } else if (type === 'speaker') {
      state.remotes[id] = { id, name: safeName, room, type: 'speaker', capabilities: ['power', 'audio'], power: false, target: 'ลำโพง' };
    } else if (type === 'remote') {
      state.remotes[id] = { id, name: safeName, room, type: 'remote', capabilities: ['power'], power: false, target: 'อุปกรณ์อินฟราเรด' };
    } else {
      state.cameras.list.push({
        id,
        name: safeName,
        room,
        model: 'TrueX Smart Camera',
        status: 'ออนไลน์ • พร้อมตั้งค่า',
        capabilities: ['camera', 'motion'],
        url: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80'
      });
    }

    state.deviceFilters.room = 'all';
    state.deviceFilters.category = 'all';
    if (typeof window._syncDevicesPopovers === 'function') {
      window._syncDevicesPopovers();
    }

    state.hasConnectedDevices = true;
    state.connectedDeviceIds.push(id);
    state.simulationPreset = null;
    state.homeWidgets.visible = state.homeWidgets.visible.filter((widgetId) => {
      return widgetId === 'pm25' ? hasCapability('pm25') : false;
    });
    addActivity(`เพิ่ม ${safeName} ใน${room} สำเร็จ`, 'general');
    closeAddDevice();
    renderAll();
    showToast(`เพิ่ม ${safeName} สำเร็จ`, 'success');
  }

  function openLightDetail(lightId) {
    const light = state.lights[lightId];
    const modal = document.getElementById('deviceDetailModal');
    const title = document.getElementById('sheetDeviceTitle');
    const body = document.getElementById('sheetContentBody');

    if (!light || !modal) return;
    title.textContent = light.name;
    body.innerHTML = `
      <div class="detail-sheet device-detail-realistic">
        <!-- Hero Device Status Banner -->
        <div class="detail-hero-status ${light.on ? 'is-on' : 'is-off'}">
          <div class="detail-hero-icon"><i class="ph-bold ${light.on ? 'ph-lightbulb-filament' : 'ph-lightbulb'}"></i></div>
          <div class="detail-hero-meta">
            <span class="detail-hero-state">${light.on ? 'กำลังเปิดใช้งาน' : 'ปิดอยู่'}</span>
            <span class="detail-hero-room">${light.room} • TrueX Smart Light Bulb <button type="button" class="room-change-btn-inline" onclick="window.appAPI.openRoomReassignSheet('${lightId}')"><i class="ph-bold ph-arrows-left-right"></i> ย้ายห้อง</button></span>
          </div>
          <button class="switch-control ${light.on ? 'active' : ''}" role="switch" aria-checked="${light.on}" aria-label="สลับไฟ" onclick="window.appAPI.toggleLight('${lightId}'); window.appAPI.openLightDetail('${lightId}');"></button>
        </div>

        <!-- Brightness Slider Control -->
        <div class="detail-control-card">
          <div class="detail-row detail-value">
            <span class="detail-card-label"><i class="ph-bold ph-sun"></i> ความสว่าง (Brightness)</span>
            <span class="detail-value-accent" id="sheetBrightValTxt">${light.brightness}%</span>
          </div>
          <div class="slider-with-icons">
            <i class="ph-bold ph-sun-dim slider-icon-left"></i>
            <input type="range" class="range-ctrl real-range" min="1" max="100" value="${light.brightness}" style="--range-progress:${light.brightness}%;" oninput="window.appAPI.setBrightness('${lightId}', this.value); document.getElementById('sheetBrightValTxt').textContent = this.value + '%'; this.style.setProperty('--range-progress', this.value + '%');" />
            <i class="ph-bold ph-sun slider-icon-right"></i>
          </div>
          <div class="quick-preset-row">
            <button type="button" class="preset-pill ${light.brightness === 25 ? 'active' : ''}" onclick="window.appAPI.setBrightness('${lightId}', 25); window.appAPI.openLightDetail('${lightId}');">25% หรี่</button>
            <button type="button" class="preset-pill ${light.brightness === 50 ? 'active' : ''}" onclick="window.appAPI.setBrightness('${lightId}', 50); window.appAPI.openLightDetail('${lightId}');">50% พอดี</button>
            <button type="button" class="preset-pill ${light.brightness === 80 ? 'active' : ''}" onclick="window.appAPI.setBrightness('${lightId}', 80); window.appAPI.openLightDetail('${lightId}');">80% สว่าง</button>
            <button type="button" class="preset-pill ${light.brightness === 100 ? 'active' : ''}" onclick="window.appAPI.setBrightness('${lightId}', 100); window.appAPI.openLightDetail('${lightId}');">100% สูงสุด</button>
          </div>
        </div>

        <!-- Color Temperature / Lighting Mode -->
        <div class="detail-control-card">
          <span class="detail-card-label"><i class="ph-bold ph-palette"></i> โทนแสงและอุณหภูมิสี</span>
          <div class="detail-color-temp-grid">
            <button type="button" class="temp-card warm ${light.colorTemp === 'Warm White' ? 'active' : ''}" onclick="window.appAPI.setColorTemp('${lightId}', 'Warm White'); window.appAPI.openLightDetail('${lightId}');">
              <div class="temp-card-preview warm-preview"></div>
              <span class="temp-card-name">Warm White</span>
              <span class="temp-card-kelvin">2700K ส้มอุ่น</span>
            </button>
            <button type="button" class="temp-card daylight ${light.colorTemp === 'Daylight' ? 'active' : ''}" onclick="window.appAPI.setColorTemp('${lightId}', 'Daylight'); window.appAPI.openLightDetail('${lightId}');">
              <div class="temp-card-preview daylight-preview"></div>
              <span class="temp-card-name">Daylight</span>
              <span class="temp-card-kelvin">6500K ขาวสว่าง</span>
            </button>
            <button type="button" class="temp-card cool ${light.colorTemp === 'Cool White' ? 'active' : ''}" onclick="window.appAPI.setColorTemp('${lightId}', 'Cool White'); window.appAPI.openLightDetail('${lightId}');">
              <div class="temp-card-preview cool-preview"></div>
              <span class="temp-card-name">Cool White</span>
              <span class="temp-card-kelvin">4000K ขาวธรรมชาติ</span>
            </button>
          </div>
        </div>

        <!-- Smart Schedules & Automation Card -->
        <div class="detail-control-card">
          <span class="detail-card-label"><i class="ph-bold ph-timer"></i> ตั้งเวลาและการทำงานอัตโนมัติ</span>
          <div class="detail-action-list">
            <div class="detail-action-item">
              <div class="detail-action-icon"><i class="ph-bold ph-alarm"></i></div>
              <div class="detail-action-text">
                <strong>ตั้งเวลาเปิด/ปิด (Timer)</strong>
                <span>ปิดอัตโนมัติเมื่อครบ 30 นาที</span>
              </div>
              <button type="button" class="detail-action-btn" onclick="showToast('ตั้งเวลาปิดไฟใน 30 นาทีแล้ว', 'success')">ตั้งเวลา</button>
            </div>
            <div class="detail-action-item">
              <div class="detail-action-icon"><i class="ph-bold ph-sun-horizon"></i></div>
              <div class="detail-action-text">
                <strong>เปิดไฟตามเวลาพระอาทิตย์ตก</strong>
                <span>ทำงานทุกวัน เวลา 18:30 น.</span>
              </div>
              <span class="addon-mini-badge badge-brand">เปิดอยู่</span>
            </div>
          </div>
        </div>
      </div>
    `;
    if (!modal.classList.contains('open')) deviceDetailTrigger = document.activeElement;
    modal.classList.add('open');
    modal.querySelector('.modal-sheet')?.addEventListener('animationend', () => {
      document.getElementById('closeDeviceDetailBtn')?.focus({ preventScroll: true });
    }, { once: true });
  }

  function openAcDetail(remoteId) {
    const ac = state.remotes[remoteId];
    const modal = document.getElementById('deviceDetailModal');
    const title = document.getElementById('sheetDeviceTitle');
    const body = document.getElementById('sheetContentBody');

    if (!ac || !modal) return;
    title.textContent = ac.name;
    body.innerHTML = `
      <div class="detail-sheet device-detail-realistic">
        <!-- Hero AC Power Status -->
        <div class="detail-hero-status ${ac.power ? 'is-on' : 'is-off'}">
          <div class="detail-hero-icon"><i class="ph-bold ph-snowflake"></i></div>
          <div class="detail-hero-meta">
            <span class="detail-hero-state">${ac.power ? 'เครื่องปรับอากาศกำลังทำงาน' : 'ปิดการทำงาน'}</span>
            <span class="detail-hero-room">${ac.room} • TrueX IR Remote Controller <button type="button" class="room-change-btn-inline" onclick="window.appAPI.openRoomReassignSheet('${remoteId}')"><i class="ph-bold ph-arrows-left-right"></i> ย้ายห้อง</button></span>
          </div>
          <button class="switch-control ${ac.power ? 'active' : ''}" role="switch" aria-checked="${ac.power}" aria-label="สลับแอร์" onclick="window.appAPI.toggleRemote('${remoteId}'); window.appAPI.openAcDetail('${remoteId}');"></button>
        </div>

        <!-- Temperature Dial & Stepper -->
        <div class="detail-control-card ac-dial-card">
          <div class="ac-dial-wrapper">
            <div class="ac-dial-circle">
              <span class="ac-dial-unit">อุณหภูมิเป้าหมาย</span>
              <div class="detail-temp-display">${ac.temp}°<span>C</span></div>
              <div class="ac-dial-status">${ac.mode} • แรงลม อัตโนมัติ</div>
            </div>
          </div>
          <div class="ac-temp-stepper">
            <button type="button" class="ac-step-btn" aria-label="ลดอุณหภูมิ 1 องศา" onclick="window.appAPI.adjustTemp(-1); window.appAPI.openAcDetail('${remoteId}');"><i class="ph-bold ph-minus"></i></button>
            <span class="ac-step-label">ปรับอุณหภูมิ</span>
            <button type="button" class="ac-step-btn" aria-label="เพิ่มอุณหภูมิ 1 องศา" onclick="window.appAPI.adjustTemp(1); window.appAPI.openAcDetail('${remoteId}');"><i class="ph-bold ph-plus"></i></button>
          </div>
        </div>

        <!-- Mode Selector -->
        <div class="detail-control-card">
          <span class="detail-card-label"><i class="ph-bold ph-sliders"></i> โหมดการทำงาน (Operation Mode)</span>
          <div class="ac-mode-grid">
            <button type="button" class="ac-mode-btn ${ac.mode === 'โหมดเย็น' ? 'active' : ''}" onclick="window.appAPI.setAcMode('${remoteId}', 'โหมดเย็น'); window.appAPI.openAcDetail('${remoteId}');">
              <i class="ph-bold ph-snowflake"></i>
              <span>ทำความเย็น (Cool)</span>
            </button>
            <button type="button" class="ac-mode-btn ${ac.mode === 'โหมดลดความชื้น' ? 'active' : ''}" onclick="window.appAPI.setAcMode('${remoteId}', 'โหมดลดความชื้น'); window.appAPI.openAcDetail('${remoteId}');">
              <i class="ph-bold ph-drop"></i>
              <span>ลดความชื้น (Dry)</span>
            </button>
            <button type="button" class="ac-mode-btn ${ac.mode === 'โหมดพัดลม' ? 'active' : ''}" onclick="window.appAPI.setAcMode('${remoteId}', 'โหมดพัดลม'); window.appAPI.openAcDetail('${remoteId}');">
              <i class="ph-bold ph-fan"></i>
              <span>พัดลม (Fan)</span>
            </button>
            <button type="button" class="ac-mode-btn ${ac.mode === 'โหมดประหยัด' ? 'active' : ''}" onclick="window.appAPI.setAcMode('${remoteId}', 'โหมดประหยัด'); window.appAPI.openAcDetail('${remoteId}');">
              <i class="ph-bold ph-leaf"></i>
              <span>Eco ประหยัดไฟ</span>
            </button>
          </div>
        </div>

        <!-- Fan Speed & Swing Control -->
        <div class="detail-control-card">
          <span class="detail-card-label"><i class="ph-bold ph-wind"></i> ความเร็วพัดลมและทิศทางลม</span>
          <div class="quick-preset-row">
            <button type="button" class="preset-pill active" onclick="showToast('ตั้งค่าแรงลมอัตโนมัติ', 'info')">Auto</button>
            <button type="button" class="preset-pill" onclick="showToast('ตั้งค่าแรงลมระดับ 1', 'info')">เบา (1)</button>
            <button type="button" class="preset-pill" onclick="showToast('ตั้งค่าแรงลมระดับ 2', 'info')">กลาง (2)</button>
            <button type="button" class="preset-pill" onclick="showToast('ตั้งค่าแรงลมระดับ 3 (Turbo)', 'info')">แรง (Turbo)</button>
          </div>
          <div class="detail-action-list" style="margin-top: 12px;">
            <div class="detail-action-item">
              <div class="detail-action-icon"><i class="ph-bold ph-arrows-out-line-vertical"></i></div>
              <div class="detail-action-text">
                <strong>การสวิงของบานพับ (Swing)</strong>
                <span>สวิงขึ้น-ลงอัตโนมัติ</span>
              </div>
              <span class="addon-mini-badge badge-brand">เปิดอยู่</span>
            </div>
          </div>
        </div>
      </div>
    `;
    if (!modal.classList.contains('open')) deviceDetailTrigger = document.activeElement;
    modal.classList.add('open');
    modal.querySelector('.modal-sheet')?.addEventListener('animationend', () => {
      document.getElementById('closeDeviceDetailBtn')?.focus({ preventScroll: true });
    }, { once: true });
  }

  function openSensorDetail(sensorId) {
    const sensor = state.sensors[sensorId];
    const modal = document.getElementById('deviceDetailModal');
    const title = document.getElementById('sheetDeviceTitle');
    const body = document.getElementById('sheetContentBody');

    if (!sensor || !modal) return;
    title.textContent = sensor.name;
    const isDoor = sensorId === 'frontDoor';
    const isOpen = sensor.open;
    body.innerHTML = `
      <div class="detail-sheet device-detail-realistic">
        <!-- Sensor Live Status Banner -->
        <div class="detail-hero-status ${isOpen ? 'is-alert' : 'is-safe'}">
          <div class="detail-hero-icon"><i class="ph-bold ${isDoor ? (isOpen ? 'ph-door-open' : 'ph-door') : (isOpen ? 'ph-frame-corners' : 'ph-check-circle')}"></i></div>
          <div class="detail-hero-meta">
            <span class="detail-hero-state">${isOpen ? (isDoor ? 'ประตูเปิดอยู่' : 'หน้าต่างเปิดแง้มอยู่') : 'ปิดสนิท (ปกติ)'}</span>
            <span class="detail-hero-room">${sensor.room} • TrueX Smart ${isDoor ? 'Door' : 'Window'} Sensor <button type="button" class="room-change-btn-inline" onclick="window.appAPI.openRoomReassignSheet('${sensorId}')"><i class="ph-bold ph-arrows-left-right"></i> ย้ายห้อง</button></span>
          </div>
          <span class="sensor-status-badge ${isOpen ? 'alert' : 'safe'}">
            <i class="ph-bold ${isOpen ? 'ph-warning-circle' : 'ph-check-circle'}"></i>
            ${isOpen ? 'แจ้งเตือน' : 'ปลอดภัย'}
          </span>
        </div>

        <!-- Sensor Diagnostics & Hardware Telemetry -->
        <div class="detail-control-card">
          <span class="detail-card-label"><i class="ph-bold ph-activity"></i> สถานะฮาร์ดแวร์และการเชื่อมต่อ</span>
          <div class="sensor-diag-grid">
            <div class="sensor-diag-item">
              <span class="diag-label">ระดับแบตเตอรี่</span>
              <div class="diag-val"><i class="ph-bold ph-battery-high"></i> ${sensor.battery}%</div>
              <div class="diag-bar"><div class="diag-bar-fill" style="width: ${sensor.battery}%;"></div></div>
            </div>
            <div class="sensor-diag-item">
              <span class="diag-label">สถานะสัญญาณ</span>
              <div class="diag-val"><i class="ph-bold ph-wifi-high"></i> -54 dBm</div>
              <span class="diag-sub">Zigbee 3.0 (ดีเยี่ยม)</span>
            </div>
            <div class="sensor-diag-item">
              <span class="diag-label">อุณหภูมิแวดล้อม</span>
              <div class="diag-val"><i class="ph-bold ph-thermometer"></i> 26.4°C</div>
              <span class="diag-sub">เซนเซอร์ภายใน</span>
            </div>
            <div class="sensor-diag-item">
              <span class="diag-label">อัปเดตล่าสุด</span>
              <div class="diag-val" style="font-size:13px;"><i class="ph-bold ph-clock"></i> เมื่อสักครู่</div>
              <span class="diag-sub">เรียลไทม์</span>
            </div>
          </div>
        </div>

        <!-- Event History Timeline for this sensor -->
        <div class="detail-control-card">
          <span class="detail-card-label"><i class="ph-bold ph-clock-counter-clockwise"></i> บันทึกเหตุการณ์ 24 ชั่วโมงล่าสุด</span>
          <div class="sensor-timeline">
            <div class="timeline-row">
              <div class="timeline-dot ${isOpen ? 'alert' : 'safe'}"></div>
              <div class="timeline-info">
                <strong>${isOpen ? (isDoor ? 'ประตูเปิด' : 'หน้าต่างเปิด') : (isDoor ? 'ประตูปิดสนิท' : 'หน้าต่างปิดสนิท')}</strong>
                <span>วันนี้ • 09:30 น.</span>
              </div>
            </div>
            <div class="timeline-row">
              <div class="timeline-dot safe"></div>
              <div class="timeline-info">
                <strong>ตรวจสอบสถานะฮาร์ดแวร์ปกติ</strong>
                <span>วันนี้ • 06:00 น.</span>
              </div>
            </div>
            <div class="timeline-row">
              <div class="timeline-dot safe"></div>
              <div class="timeline-info">
                <strong>ประตูปิดสนิท</strong>
                <span>เมื่อวานนี้ • 22:45 น.</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Notification & Security Link -->
        <div class="detail-control-card">
          <span class="detail-card-label"><i class="ph-bold ph-bell-ringing"></i> การตั้งค่าความปลอดภัย</span>
          <div class="detail-action-list">
            <div class="detail-action-item">
              <div class="detail-action-icon"><i class="ph-bold ph-shield-warning"></i></div>
              <div class="detail-action-text">
                <strong>ส่งแจ้งเตือนเมื่อเปิดค้างเกิน 5 นาที</strong>
                <span>แจ้งเตือนผ่าน TrueX App & SMS</span>
              </div>
              <span class="addon-mini-badge badge-brand">เปิดอยู่</span>
            </div>
          </div>
        </div>
      </div>
    `;
    if (!modal.classList.contains('open')) deviceDetailTrigger = document.activeElement;
    modal.classList.add('open');
    modal.querySelector('.modal-sheet')?.addEventListener('animationend', () => {
      document.getElementById('closeDeviceDetailBtn')?.focus({ preventScroll: true });
    }, { once: true });
  }

  function getDeviceTechnicalName(device) {
    if (device?.model) return device.model;
    if (device?.type === 'light') return 'TrueX Smart Light Bulb';
    if (device?.type === 'sensor') return 'TrueX Smart Door / Window Sensor';
    if (device?.type === 'remote') return 'TrueX IR Remote';
    return 'TrueX Smart Device';
  }

  function refreshSecurityViews() {
    renderSecurity();
    renderControllerState();
    renderDeviceCards();
    renderNotifications();
  }

  function acknowledgeSecurityEvent(eventKey) {
    const eventId = eventKey === 'motion' ? 'live-motion'
      : eventKey === 'frontDoor' ? 'live-door'
      : eventKey === 'bedroomWindow' ? 'live-win'
      : eventKey === 'health' ? 'live-health'
      : eventKey;
    if (eventId && !state.acknowledgedEventIds.includes(eventId)) state.acknowledgedEventIds.push(eventId);
    if (eventKey === 'motion') {
      state.motion.acknowledged = true;
      addActivity('ผู้ใช้รับทราบสัญญาณตรวจจับการเคลื่อนไหวแล้ว', 'security');
    } else {
      addActivity(`ผู้ใช้รับทราบเหตุการณ์ ${eventKey === 'frontDoor' ? 'ประตูหน้าบ้าน' : eventKey === 'bedroomWindow' ? 'หน้าต่างห้องนอน' : eventKey === 'health' ? 'ระบบความปลอดภัย' : eventKey}`, 'security');
    }
    refreshSecurityViews();
    closeDetailModal();
  }

  function acknowledgeAllSecurityEvents() {
    const currentEvents = getSecurityEvents();
    currentEvents.forEach((event) => {
      if (event.id && !state.acknowledgedEventIds.includes(event.id)) state.acknowledgedEventIds.push(event.id);
      if (event.key === 'motion') state.motion.acknowledged = true;
      if (!event.key && !state.dismissedAlertIds.includes(event.id)) state.dismissedAlertIds.push(event.id);
    });
    addActivity('ผู้ใช้รับทราบเหตุการณ์ความปลอดภัยทั้งหมดแล้ว', 'security');
    refreshSecurityViews();
    closeDetailModal();
  }

  let deviceDetailTrigger = null;

  function openSecurityDetail() {
    const modal = document.getElementById('deviceDetailModal');
    const title = document.getElementById('sheetDeviceTitle');
    const body = document.getElementById('sheetContentBody');
    const events = getSecurityEvents();
    if (!modal || !title || !body) return;
    title.textContent = 'ความปลอดภัย';
    const sevLabels = { critical: 'ฉุกเฉิน', warning: 'เฝ้าระวัง', info: 'ทั่วไป' };
    const sevCount = (sev) => events.filter((e) => (e.severity || 'info') === sev).length;
    body.innerHTML = events.length ? `
      <div class="security-event-sheet">
        <div class="security-event-summary">
          <strong>${events.length} เหตุการณ์ที่ต้องจัดการ</strong>
          <div class="security-event-summary-chips">
            ${sevCount('critical') ? `<span class="security-summary-sev"><span class="sev-dot sev-critical"></span>${sevCount('critical')} ฉุกเฉิน</span>` : ''}
            ${sevCount('warning') ? `<span class="security-summary-sev"><span class="sev-dot sev-warning"></span>${sevCount('warning')} เฝ้าระวัง</span>` : ''}
            ${sevCount('info') ? `<span class="security-summary-sev"><span class="sev-dot sev-info"></span>${sevCount('info')} ทั่วไป</span>` : ''}
          </div>
        </div>
        <div class="security-event-list">
          ${events.map(event => `
            <div class="security-event-row ${event.severity || 'info'}">
              <div class="security-event-icon"><i class="ph-bold ${event.icon}"></i></div>
              <div class="security-event-copy">
                <div class="security-event-title-row">
                  <strong>${event.title}</strong>
                  <span class="security-event-sev sev-${event.severity || 'info'}">${sevLabels[event.severity] || 'ทั่วไป'}</span>
                </div>
                <span>${event.description}</span>
                <div class="security-event-meta">${serviceTagHtml(event)}<span>${event.location} • ${event.time}</span></div>
              </div>
              ${event.key ? `<button type="button" class="security-event-action" onclick="window.appAPI.acknowledgeSecurityEvent('${event.key}')">ฉันตรวจสอบแล้ว</button>` : ''}
            </div>`).join('')}
        </div>
        ${events.length > 1 ? '<button type="button" class="security-ack-all" onclick="window.appAPI.acknowledgeAllSecurityEvents()">ฉันตรวจสอบทั้งหมดแล้ว</button>' : ''}
      </div>` : state.hasConnectedDevices
        ? '<div class="device-empty-state"><i class="ph-bold ph-shield-check"></i><strong>บ้านปลอดภัย</strong><span>ไม่มีเหตุการณ์ที่ต้องจัดการ</span></div>'
        : '<div class="device-empty-state"><i class="ph-bold ph-shield-check"></i><strong>ยังไม่มีอุปกรณ์ความปลอดภัย</strong><span>เพิ่มเซนเซอร์หรือกล้องที่รองรับเพื่อเริ่มปกป้องบ้าน</span></div>';
    if (!modal.classList.contains('open')) deviceDetailTrigger = document.activeElement;
    modal.classList.add('open');
    modal.querySelector('.modal-sheet')?.addEventListener('animationend', () => {
      document.getElementById('closeDeviceDetailBtn')?.focus({ preventScroll: true });
    }, { once: true });
  }

  const cameraRecommendations = [
    { id: 'cam1', name: 'Cube QHD 4MP', desc: 'เลนส์มุมกว้าง 4mm เหมาะทางเข้า', price: '฿1,690', img: 'assets/products/device-camera-cube.png' },
    { id: 'cam2', name: '5 PRO AI 3K', desc: 'AI Tracking หมุน 360°', price: '฿2,490', img: 'assets/products/device-camera-5pro.png' },
    { id: 'cam3', name: 'Outdoor 4G Solar', desc: 'กันน้ำ IP65 โซลาร์เซลล์', price: '฿3,490', img: 'assets/products/cctv-solar.png' }
  ];
  function openCamDetail(cameraId = state.cameras.activeId) {
    const cam = state.cameras.list.find(c => c.id === cameraId) || state.cameras.list[0];
    const modal = document.getElementById('deviceDetailModal');
    const title = document.getElementById('sheetDeviceTitle');
    const body = document.getElementById('sheetContentBody');

    if (!modal || !cam) return;
    title.textContent = cam.name;
    const otherCams = cameraRecommendations.filter(c => c.id !== cam.id);
    body.innerHTML = `
      <div class="detail-sheet">
        <div class="detail-cam-preview">
          <img src="${cam.url}" alt="ภาพตัวอย่างกล้อง" />
          <div class="cam-badge-live"><span class="cam-pulse-dot"></span> ภาพตัวอย่าง</div>
        </div>
        <div class="detail-cam-info">ภาพตัวอย่างจำลอง • ${cam.room}</div>
        ${cam.supportedServices && cam.supportedServices.length > 0 ? `
        <div class="cam-service-badges">
          <span class="cam-service-label">รองรับบริการดิจิทัล:</span>
          <div class="cam-service-list">
            ${cam.supportedServices.includes('ai-security') ? '<span class="cam-service-tag ai-security"><i class="ph-bold ph-shield-check"></i> AI Security Care</span>' : ''}
            ${cam.supportedServices.includes('ai-pet') ? '<span class="cam-service-tag ai-pet"><i class="ph-bold ph-paw-print"></i> AI Pet Care</span>' : ''}
          </div>
        </div>` : `
        <div class="cam-service-badges unsupported">
          <span class="cam-service-label"><i class="ph-bold ph-info"></i> รุ่นนี้ไม่รองรับบริการดิจิทัล</span>
          <span class="cam-service-hint">อัปเกรดเป็น TrueX 4 PRO หรือ 5 PRO เพื่อใช้ AI Security Care และ AI Pet Care</span>
        </div>`}
        <button class="ptt-button" onmousedown="this.classList.add('is-speaking'); this.querySelector('.ptt-label').textContent='กำลังส่งเสียงพูด...'" onmouseup="this.classList.remove('is-speaking'); this.querySelector('.ptt-label').textContent='กดค้างเพื่อสนทนาสองทาง (Push to Talk)'" ontouchstart="this.classList.add('is-speaking'); this.querySelector('.ptt-label').textContent='กำลังส่งเสียงพูด...'" ontouchend="this.classList.remove('is-speaking'); this.querySelector('.ptt-label').textContent='กดค้างเพื่อสนทนาสองทาง (Push to Talk)'">
          <i class="ph-bold ph-microphone" aria-hidden="true"></i><span class="ptt-label">กดค้างเพื่อสนทนาสองทาง (Push to Talk)</span>
        </button>
        ${otherCams.length ? `
        <div class="cam-recommend-section">
          <div class="cam-recommend-title">กล้อง TrueX รุ่นอื่นที่น่าสนใจ</div>
          ${otherCams.map(c => `
            <button class="cam-recommend-card" type="button" onclick="window.appAPI.closeDetailModal(); window.appAPI.openProductList();">
              <img src="${c.img}" alt="${c.name}" />
              <div class="cam-recommend-info">
                <div class="cam-recommend-name">TrueX ${c.name}</div>
                <div class="cam-recommend-desc">${c.desc}</div>
              </div>
              <span class="cam-recommend-price">${c.price}</span>
            </button>
          `).join('')}
        </div>` : ''}
      </div>
    `;
    if (!modal.classList.contains('open')) deviceDetailTrigger = document.activeElement;
    modal.classList.add('open');
    modal.querySelector('.modal-sheet')?.addEventListener('animationend', () => {
      document.getElementById('closeDeviceDetailBtn')?.focus({ preventScroll: true });
    }, { once: true });
  }

  const trapDeviceDetailFocus = createFocusTrap('deviceDetailModal', closeDetailModal, { useOpenClass: true });

  function closeDetailModal(e) {
    if (e && e.target && e.target !== e.currentTarget && !e.target.closest('#closeDeviceDetailBtn') && !e.target.closest('.modal-backdrop')) return;
    closeModalAnimated('deviceDetailModal', () => {
      deviceDetailTrigger?.focus();
      deviceDetailTrigger = null;
    });
  }

  // --- CAMERA WALL ---
  let cameraWallTrigger = null;
  let cameraWallView = 'grid';
  let cameraWallRotateTimer = null;
  let cameraWallToastTimer = null;

  function showCameraWallToast(message) {
    const toast = document.getElementById('cameraWallToast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(cameraWallToastTimer);
    cameraWallToastTimer = setTimeout(() => { toast.hidden = true; }, 2200);
  }

  const trapCameraWallFocus = createFocusTrap('cameraWallScreen', closeCameraWall, { selector: 'button, [tabindex]:not([tabindex="-1"])' });

  function renderCameraWall() {
    const grid = document.getElementById('cameraWallGrid');
    const online = document.getElementById('cameraWallOnline');
    if (!grid) return;
    const cameras = state.cameras.list.filter(camera => state.connectedDeviceIds.includes(camera.id));
    const onlineCount = cameras.filter(c => c.connectionStatus === 'online').length;
    if (online) online.textContent = `${onlineCount} กล้องออนไลน์`;
    grid.className = `cam-wall-grid ${cameraWallView === 'expanded' ? 'expanded' : ''}`;
    grid.innerHTML = cameras.length ? cameras.map(camera => {
      const cs = camera.connectionStatus || 'online';
      const isOffline = cs === 'offline';
      const isLoading = cs === 'loading';
      const hasError = cs === 'error';
      const isOnline = cs === 'online';
      const statusBadge = isOnline
        ? '<span class="cam-wall-live"><span class="cam-pulse-dot"></span> สด (LIVE)</span>'
        : isLoading
        ? '<span class="cam-wall-loading-badge"><i class="ph-bold ph-arrows-clockwise"></i> กำลังเชื่อมต่อ</span>'
        : isOffline
        ? '<span class="cam-wall-offline-badge"><i class="ph-bold ph-video-camera-slash"></i> ออฟไลน์</span>'
        : '<span class="cam-wall-error-badge"><i class="ph-bold ph-warning-circle"></i> ไม่สามารถเชื่อมต่อได้</span>';
      const feedContent = isLoading
        ? '<div class="cam-wall-skeleton" role="status" aria-label="กำลังเชื่อมต่อกล้อง"></div>'
        : hasError
        ? '<div class="cam-wall-error-state"><i class="ph-bold ph-video-camera-slash"></i><span>ภาพขัดข้อง</span></div>'
        : isOffline
        ? '<div class="cam-wall-offline-state"><i class="ph-bold ph-video-camera-slash"></i><span>ไม่มีภาพสด</span></div>'
        : `<img src="${camera.url}" alt="ภาพจาก ${camera.name}" />`;
      const serviceBadges = getCameraServiceIds(camera).map(serviceId => {
        const serviceMeta = {
          cloud: ['svc-cloud', 'Cloud', 'ph-cloud-arrow-up'],
          'ai-pet': ['svc-pet', 'Pet Care', 'ph-paw-print'],
          'ai-security': ['svc-security', 'Security', 'ph-shield-check']
        }[serviceId];
        if (!serviceMeta) return '';
        return `<span class="cam-wall-svc-badge ${serviceMeta[0]}" title="${serviceMeta[1]}"><i class="ph-bold ${serviceMeta[2]}"></i><span>${serviceMeta[1]}</span></span>`;
      }).join('');
      return `
        <article class="cam-wall-tile${isOffline ? ' is-offline' : ''}${isLoading ? ' is-loading' : ''}${hasError ? ' has-error' : ''}" data-camera-id="${camera.id}" role="button" tabindex="0" aria-label="เปิดกล้อง ${camera.name}">
        <div class="cam-wall-feed">
          ${feedContent}
          <div class="cam-wall-top">
            ${statusBadge}
          </div>
        </div>
        <div class="cam-wall-info-bar">
          <div class="cam-wall-info-main">
            <span class="cam-wall-cam-title">${camera.name}</span>
            <span class="cam-wall-room-tag">${camera.room}</span>
          </div>
          ${serviceBadges ? `<div class="cam-wall-services">${serviceBadges}</div>` : ''}
        </div>
      </article>
    `;
    }).join('') : '<div class="camera-empty-state"><i class="ph-bold ph-video-camera-slash"></i><strong>ยังไม่มีกล้องที่เชื่อมต่อ</strong><span>เพิ่มกล้องเพื่อเริ่มดูหลายกล้อง</span></div>';

    grid.querySelectorAll('.cam-wall-tile').forEach(tile => {
      const open = () => {
        state.cameras.activeId = tile.dataset.cameraId;
        openCameraControl();
      };
      tile.addEventListener('click', open);
      tile.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); } });
    });
  }

  function openCameraWall(isBack = false) {
    const screen = document.getElementById('cameraWallScreen');
    if (!screen) return;
    if (!isBack) {
      cameraWallTrigger = document.activeElement;
      navPushScreen('cameraWallScreen', (a, b) => openCameraWall(b), closeCameraWallDirect);
    }
    renderCameraWall();
    screen.hidden = false;
    document.getElementById('closeCameraWallBtn')?.focus({ preventScroll: true });
  }

  function closeCameraWallDirect(callback) {
    if (cameraWallRotateTimer) { clearInterval(cameraWallRotateTimer); cameraWallRotateTimer = null; }
    closeScreenAnimated('cameraWallScreen', () => {
      cameraWallTrigger?.focus();
      cameraWallTrigger = null;
      if (callback) callback();
    });
  }

  function closeCameraWall() {
    const prev = navPopScreen('cameraWallScreen');
    closeCameraWallDirect(() => {
      if (prev && typeof prev.openFn === 'function') {
        prev.openFn(prev.arg, true);
      }
    });
  }

  // --- CAMERA CONTROL SCREEN ---
  let camCtrlTrigger = null;
  let camCtrlRecording = false;
  let camCtrlZoom = 1.0;
  let camCtrlRecTimer = null;

  function openCameraControl(camIdOrBack = null, isBack = false) {
    const screen = document.getElementById('cameraControlScreen');
    if (!screen) return;
    let actualIsBack = false;
    if (typeof camIdOrBack === 'boolean') {
      actualIsBack = camIdOrBack;
    } else if (typeof camIdOrBack === 'string' && state.cameras.list.some(c => c.id === camIdOrBack)) {
      state.cameras.activeId = camIdOrBack;
      actualIsBack = Boolean(isBack);
    } else if (isBack) {
      actualIsBack = true;
    }
    if (!actualIsBack) {
      camCtrlTrigger = document.activeElement;
      navPushScreen('cameraControlScreen', (a, b) => openCameraControl(state.cameras.activeId, b), closeCameraControlDirect);
    }
    const cam = state.cameras.list.find(c => c.id === state.cameras.activeId) || state.cameras.list[0];
    if (!cam) return;
    document.getElementById('camCtrlTitle').textContent = cam.name;
    document.getElementById('camCtrlModel').textContent = cam.model;
    const feedImg = document.getElementById('camCtrlFeedImg');
    const statusEl = document.getElementById('camCtrlStatus');
    const feedBadge = document.querySelector('.cam-ctrl-feed-badge');
    const feed = document.querySelector('.cam-ctrl-feed');
    const feedState = document.getElementById('camCtrlFeedState');
    const cs = cam.connectionStatus || 'online';
    const isOnline = cs === 'online';
    const isLoading = cs === 'loading';
    const isError = cs === 'error';
    if (feedImg) {
      feedImg.style.transform = '';
      if (isOnline) {
        feedImg.src = cam.url;
        feedImg.hidden = false;
        feedImg.style.display = '';
        feedImg.onerror = () => {
          feedImg.hidden = true;
          if (feed) feed.dataset.feedState = 'error';
        };
      } else {
        feedImg.removeAttribute('src');
        feedImg.hidden = true;
        feedImg.style.display = 'none';
      }
    }
    if (statusEl) {
      statusEl.className = `cam-ctrl-status ${cs}`;
      statusEl.innerHTML = isOnline
        ? '<span class="cam-pulse-dot"></span><span>LIVE</span>'
        : isLoading
        ? '<i class="ph-bold ph-arrows-clockwise"></i><span>กำลังเชื่อมต่อ</span>'
        : isError
        ? '<i class="ph-bold ph-warning-circle"></i><span>ขัดข้อง</span>'
        : '<i class="ph-bold ph-wifi-slash"></i><span>ออฟไลน์</span>';
    }
    if (feed) {
      feed.dataset.feedState = isOnline ? 'online' : isLoading ? 'loading' : isError ? 'error' : 'offline';
      feed.setAttribute('aria-busy', String(isLoading));
    }
    if (feedState) {
      feedState.hidden = isOnline;
      feedState.className = 'cam-ctrl-feed-state';
      if (!isOnline) {
        feedState.classList.add(isLoading ? 'loading' : isError ? 'error' : 'offline');
        feedState.innerHTML = isLoading
          ? '<i class="ph-bold ph-arrows-clockwise"></i><strong>กำลังเชื่อมต่อ</strong>'
          : isError
          ? '<i class="ph-bold ph-warning-circle"></i><strong>ภาพขัดข้อง</strong>'
          : '<i class="ph-bold ph-video-camera-slash"></i><strong>กล้องออฟไลน์</strong>';
      }
    }
    if (feedBadge) feedBadge.hidden = !isOnline;
    camCtrlZoom = 1.0;
    document.getElementById('ptzZoomLabel').textContent = '1.0x';
    camCtrlRecording = false;
    updateRecUI();
    // Render digital services for this camera — SELL ONE SERVICE AT A TIME:
    // owned services = quiet status rows, then a single upsell card (the ladder's
    // next offer) that opens the pitch sheet. Never a multi-service price menu.
    const svcContainer = document.getElementById('camCtrlServices');
    if (svcContainer) {
      const supported = cam.supportedServices || [];
      const isAI = supported.some(s => s.startsWith('ai-'));

      const sub = getCameraServiceState(cam.id);
      const activeRows = [];
      if (sub.cloudPlan === '7days') {
        activeRows.push({ color: 'ai-cloud', icon: 'ph-cloud-check', name: 'TrueX Cloud 7 วัน', desc: 'บันทึกวิดีโอย้อนหลังบนคลาวด์ ดูได้ทุกที่' });
      } else if (sub.cloudPlan === '30days') {
        activeRows.push({ color: 'ai-cloud', icon: 'ph-cloud-check', name: 'Cloud Plus 30 วัน', desc: 'บันทึกวิดีโอย้อนหลัง 30 วัน ดูได้ทุกที่' });
      }
      if (sub.aiSecurity) activeRows.push({ color: 'ai-sec', icon: 'ph-shield-check', name: 'AI Security Care', desc: 'ตรวจจับบุคคลและเสียงผิดปกติ แจ้งเตือน 24 ชม.' });
      if (sub.aiPet) activeRows.push({ color: 'ai-pet', icon: 'ph-paw-print', name: 'AI Pet Care', desc: 'ติดตามและแจ้งเตือนพฤติกรรมสัตว์เลี้ยง AI' });

      const offer = getCameraUpSellOffer(cam.id);
      const pitch = cameraServicePitch[offer.id];
      const upsellColor = offer.id === 'ai-pet' ? 'ai-pet' : offer.id === 'ai-security' ? 'ai-sec' : 'ai-cloud';
      const upsellRow = pitch ? `
        <button type="button" class="cam-ctrl-svc-card is-upsell-sub" onclick="window.appAPI.openCameraServiceSheet('${cam.id}')">
          <div class="cam-ctrl-svc-icon ${upsellColor}"><i class="ph-bold ${pitch.icon}"></i></div>
          <div class="cam-ctrl-svc-info">
            <div class="cam-ctrl-svc-name">${pitch.name}</div>
            <div class="cam-ctrl-svc-desc">${pitch.benefits[0]}</div>
          </div>
          <span class="cam-ctrl-svc-badge promo"><i class="ph-bold ph-sparkle"></i> ${pitch.price}</span>
        </button>` : `
        <div class="cam-ctrl-svc-card is-active-sub">
          <div class="cam-ctrl-svc-icon ai-cloud"><i class="ph-bold ph-seal-check"></i></div>
          <div class="cam-ctrl-svc-info">
            <div class="cam-ctrl-svc-name">ครบทุกบริการของกล้องนี้แล้ว</div>
            <div class="cam-ctrl-svc-desc">Cloud + AI ครบถ้วน</div>
          </div>
          <span class="cam-ctrl-svc-badge active"><i class="ph-bold ph-check-circle"></i> ใช้งานอยู่</span>
        </div>`;

      let softTipHtml = '';
      if (!isAI) {
        softTipHtml = `
          <div class="cam-ctrl-soft-tip">
            <div class="cam-ctrl-tip-icon"><i class="ph-bold ph-lightbulb"></i></div>
            <div class="cam-ctrl-tip-text">
              <strong>ต้องการ AI?</strong> ใช้ร่วมกับกล้องรุ่น TrueX PRO AI
            </div>
          </div>`;
      }

      svcContainer.innerHTML = `
        <div class="cam-ctrl-svc-title">บริการดิจิทัล</div>
        ${activeRows.map(s => `
          <div class="cam-ctrl-svc-card is-active-sub">
            <div class="cam-ctrl-svc-icon ${s.color}"><i class="ph-bold ${s.icon}"></i></div>
            <div class="cam-ctrl-svc-info">
              <div class="cam-ctrl-svc-name">${s.name}</div>
              <div class="cam-ctrl-svc-desc">${s.desc}</div>
            </div>
            <span class="cam-ctrl-svc-badge active"><i class="ph-bold ph-check-circle"></i> ใช้งานอยู่</span>
          </div>`).join('')}
        ${upsellRow}
        ${softTipHtml}
      `;
    }
    screen.hidden = false;
    updateCamCtrlClock();
  }

  function closeCameraControlDirect(callback) {
    if (camCtrlRecording) { camCtrlRecording = false; clearInterval(camCtrlRecTimer); camCtrlRecTimer = null; updateRecUI(); }
    closeScreenAnimated('cameraControlScreen', () => {
      camCtrlTrigger?.focus();
      camCtrlTrigger = null;
      if (callback) callback();
    });
  }

  function closeCameraControl() {
    const prev = navPopScreen('cameraControlScreen');
    closeCameraControlDirect(() => {
      if (prev && typeof prev.openFn === 'function') {
        prev.openFn(prev.arg, true);
      }
    });
  }

  function updateRecUI() {
    const indicator = document.getElementById('camCtrlRecIndicator');
    const btn = document.getElementById('camCtrlRecordBtn');
    const icon = document.getElementById('camCtrlRecordIcon');
    const label = document.getElementById('camCtrlRecordLabel');
    if (indicator) indicator.hidden = !camCtrlRecording;
    if (btn) btn.classList.toggle('recording', camCtrlRecording);
    if (icon) icon.className = camCtrlRecording ? 'ph-bold ph-fill ph-stop' : 'ph-bold ph-circle';
    if (label) label.textContent = camCtrlRecording ? 'หยุด' : 'บันทึก';
  }

  function updateCamCtrlClock() {
    const el = document.getElementById('camCtrlFeedTime');
    if (!el || document.getElementById('cameraControlScreen')?.hidden) return;
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    el.textContent = `${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  }

  const trapCameraControlFocus = createFocusTrap('cameraControlScreen', closeCameraControl, { selector: 'button, [tabindex]:not([tabindex="-1"])' });

  // --- HOME SELECTOR ---
  let homeSelectorTrigger = null;
  function openHomeSelector() {
    const modal = document.getElementById('homeSelectorModal');
    if (!modal) return;
    homeSelectorTrigger = document.activeElement;
    modal.classList.add('open');
  }
  function closeHomeSelector() {
    closeModalAnimated('homeSelectorModal', () => {
      homeSelectorTrigger?.focus();
      homeSelectorTrigger = null;
    });
  }
  function selectHome(homeName) {
    state.homeName = homeName;
    renderHeader();
    document.getElementById('ctrlHomeNameInput').value = homeName;
    document.querySelectorAll('.home-selector-item').forEach(item => {
      const isActive = item.querySelector('.home-selector-name')?.textContent === homeName;
      item.classList.toggle('active', isActive);
      const sub = item.querySelector('.home-selector-sub');
      if (sub) sub.textContent = isActive ? 'ใช้งานอยู่' : '';
    });
    closeHomeSelector();
    showToast(`สลับไปใช้ "${homeName}" แล้ว`, 'info');
  }
  function trapHomeSelectorFocus(event) {
    const modal = document.getElementById('homeSelectorModal');
    if (!modal?.classList.contains('open')) return;
    if (event.key === 'Escape') { event.preventDefault(); closeHomeSelector(); return; }
    if (event.key !== 'Tab') return;
    const focusable = [...modal.querySelectorAll('button, [tabindex]:not([tabindex="-1"])')].filter(el => !el.disabled && el.getClientRects().length > 0);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  // --- SCENARIO SETTINGS ---
  let scenarioSettingsTrigger = null;
  const scenarioDefinitions = [
    { id: 'arrive', name: 'ถึงบ้านแล้ว', desc: 'เปิดไฟทางเดินและปิดสัญญาณเตือน', icon: 'ph-house-line' },
    { id: 'leave', name: 'ออกจากบ้าน', desc: 'ปิดไฟทุกดวงและตั้งค่าความปลอดภัย', icon: 'ph-sign-out' },
    { id: 'night', name: 'เข้านอน', desc: 'ปิดไฟหลักและเปิดการตรวจจับรอบบ้าน', icon: 'ph-moon-stars' },
    { id: 'movie', name: 'ดูหนัง', desc: 'หรี่ไฟห้องรับแขกเหลือ 20% และเปิดแอร์', icon: 'ph-film-strip' }
  ];

  // Editor action rows with live device info from state
  function sceneActionRows() {
    const l1 = state.lights.hallway;
    const l2 = state.lights.livingRoom;
    const ac = state.remotes.livingAc;
    return [
      { key: 'hallway', label: l1.name, sub: `${l1.room} • ตอนนี้${l1.on ? `เปิดอยู่ ${l1.brightness}%` : 'ปิดอยู่'}` },
      { key: 'livingRoom', label: l2.name, sub: `${l2.room} • ตอนนี้${l2.on ? `เปิดอยู่ ${l2.brightness}%` : 'ปิดอยู่'}` },
      { key: 'ac', label: ac.name, sub: `${ac.room} • ตอนนี้${ac.power ? `เปิดอยู่ ${ac.temp}°C ${ac.mode}` : 'ปิดอยู่'}` },
      { key: 'clearAlert', label: 'ปิดสัญญาณเตือน', sub: 'ยืนยันเหตุการณ์ที่ค้างอยู่ทั้งหมด' },
      { key: 'security', label: 'ระบบรักษาความปลอดภัย', sub: 'กล้องและเซนเซอร์ตรวจจับรอบบ้าน' }
    ];
  }

  // Live summary of checked actions ("what will happen when this scene runs")
  function updateSceneActionPreview(container) {
    const el = container.querySelector('.scene-action-preview');
    if (!el) return;
    const labels = [...container.querySelectorAll('input[type="checkbox"]')]
      .filter((cb) => cb.checked)
      .map((cb) => cb.closest('.scenario-editor-row')?.querySelector('strong')?.textContent)
      .filter(Boolean);
    el.innerHTML = `<i class="ph-bold ph-play-circle" aria-hidden="true"></i><span>เมื่อเปิดโหมด: ${labels.length ? labels.join(' • ') : 'ไม่มีการดำเนินการ'}</span>`;
  }

  function openScenarioSettings(scenarioId) {
    const modal = document.getElementById('scenarioSettingsModal');
    const list = document.getElementById('scenarioSettingsList');
    const scenario = scenarioDefinitions.find(item => item.id === (scenarioId || state.activeScenario)) || scenarioDefinitions[0];
    if (!modal || !list || !scenario) return;
    scenarioSettingsTrigger = document.activeElement;
    const actions = state.scenarioActions[scenario.id];
    list.innerHTML = `
      <div class="scenario-editor-heading">
        <i class="ph-bold ${scenario.icon}"></i>
        <div><strong>${scenario.name}</strong><small>${scenario.desc}</small></div>
      </div>
      <div class="scene-action-preview"></div>
      <div class="scenario-editor-list">
        ${sceneActionRows().map((row) => `<label class="scenario-editor-row"><span><strong>${row.label}</strong><small>${row.sub}</small></span><input type="checkbox" data-scenario-key="${row.key}" ${actions[row.key] ? 'checked' : ''}><i class="scenario-toggle" aria-hidden="true"></i></label>`).join('')}
        <label class="scenario-editor-row scenario-range-row"><span><strong>ความสว่างไฟ</strong><small><output id="scenarioBrightnessValue">${actions.brightness}%</output></small></span><input type="range" min="0" max="100" step="10" value="${actions.brightness}" data-scenario-key="brightness"></label>
      </div>
      <button type="button" class="add-device-submit" id="doneScenarioSettingsBtn">เสร็จสิ้น</button>`;
    updateSceneActionPreview(list);
    list.querySelectorAll('[data-scenario-key]').forEach(input => input.addEventListener('input', () => {
      const key = input.dataset.scenarioKey;
      actions[key] = input.type === 'checkbox' ? input.checked : Number(input.value);
      if (key === 'brightness') list.querySelector('#scenarioBrightnessValue').textContent = `${actions[key]}%`;
      updateSceneActionPreview(list);
    }));
    list.querySelector('#doneScenarioSettingsBtn')?.addEventListener('click', closeScenarioSettings);
    modal.classList.add('open');
    modal.querySelector('.modal-sheet')?.addEventListener('animationend', () => {
      list.querySelector('input')?.focus({ preventScroll: true });
    }, { once: true });
  }
  function closeScenarioSettings() {
    closeModalAnimated('scenarioSettingsModal', () => {
      scenarioSettingsTrigger?.focus();
      scenarioSettingsTrigger = null;
    });
  }
  function trapScenarioSettingsFocus(event) {
    const modal = document.getElementById('scenarioSettingsModal');
    if (!modal?.classList.contains('open')) return;
    if (event.key === 'Escape') { event.preventDefault(); closeScenarioSettings(); return; }
    if (event.key !== 'Tab') return;
    const focusable = [...modal.querySelectorAll('button')].filter(el => !el.disabled && el.getClientRects().length > 0);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  // --- SCENE BUILDER (Custom Scenes) ---
  let sceneBuilderTrigger = null;
  const sceneIconOptions = ['ph-house-line', 'ph-moon-stars', 'ph-film-strip', 'ph-coffee', 'ph-drop', 'ph-music-notes', 'ph-sun', 'ph-flower-lotus', 'ph-tv', 'ph-bed'];

  function getAllScenes() {
    return [...scenarioDefinitions, ...state.customScenes];
  }

  function renderScenariosRail() {
    const rail = document.querySelector('#pane-home .scenarios-rail');
    if (!rail) return;
    rail.innerHTML = getAllScenes().map((sc) => `
      <button type="button" class="scenario-chip${state.activeScenario === sc.id ? ' active' : ''}" id="sc-${sc.id}" aria-pressed="${state.activeScenario === sc.id}">
        <span class="scenario-chip-main"><i class="ph-bold ${sc.icon}" aria-hidden="true"></i><span>${sc.name}</span></span>
      </button>`).join('');
    getAllScenes().forEach((sc) => {
      document.getElementById(`sc-${sc.id}`)?.addEventListener('click', () => setScenario(sc.id));
    });
  }

  function getSceneActionSummary(sceneId) {
    const scActions = state.scenarioActions[sceneId];
    if (scActions) {
      const parts = [];
      if (scActions.hallway || scActions.livingRoom) {
        const lights = [];
        if (scActions.hallway) lights.push('ไฟทางเดิน');
        if (scActions.livingRoom) lights.push('ไฟห้องรับแขก');
        parts.push(lights.join('+'));
      }
      if (scActions.ac) parts.push(`แอร์ ${state.remotes.livingAc.temp || 24}°C`);
      if (scActions.security) parts.push('เปิดระบบตรวจจับ');
      if (scActions.clearAlert) parts.push('ปิดสัญญาณเตือน');
      if (parts.length) return parts.join(' • ');
    }
    const custom = state.customScenes.find((s) => s.id === sceneId);
    if (custom && custom.actions) {
      const parts = [];
      if (custom.actions.hallway || custom.actions.livingRoom) parts.push('ไฟส่องสว่าง');
      if (custom.actions.ac) parts.push('แอร์');
      if (custom.actions.security) parts.push('ระบบตรวจจับ');
      if (parts.length) return parts.join(' • ');
    }
    return 'สั่งการอุปกรณ์อัตโนมัติ';
  }

  function renderScenesTab() {
    const activeBanner = document.getElementById('sceneActiveBanner');
    const activeIcon = document.getElementById('sceneActiveIcon');
    const activeName = document.getElementById('sceneActiveName');
    const activeDesc = document.getElementById('sceneActiveDesc');
    const tilesGrid = document.getElementById('scenesTilesGrid');
    const autoList = document.getElementById('automationsList');

    // 1. Active Scene Status Banner
    if (state.activeScenario) {
      const all = getAllScenes();
      const activeSc = all.find((s) => s.id === state.activeScenario);
      if (activeSc && activeBanner && activeName && activeDesc) {
        activeName.textContent = activeSc.name;
        activeDesc.textContent = activeSc.desc || getSceneActionSummary(activeSc.id);
        if (activeIcon) activeIcon.className = `ph-bold ${activeSc.icon}`;
        activeBanner.hidden = false;
      }
    } else if (activeBanner) {
      activeBanner.hidden = true;
    }

    // 2. 2-Column Scene Tiles Grid (Tap = instant run)
    if (tilesGrid) {
      const allScenes = getAllScenes();
      tilesGrid.innerHTML = allScenes.map((sc) => {
        const isActive = state.activeScenario === sc.id;
        const isCustom = !scenarioDefinitions.some((d) => d.id === sc.id);
        const summary = sc.desc || getSceneActionSummary(sc.id);
        return `
          <div class="scene-tile ${isActive ? 'is-active' : ''}"
               role="button"
               tabindex="0"
               aria-pressed="${isActive}"
               onclick="window.appAPI.setScenario('${sc.id}')"
               onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();window.appAPI.setScenario('${sc.id}');}">
            <div class="scene-tile-top">
              <div class="scene-tile-icon-wrap">
                <i class="ph-bold ${sc.icon}"></i>
              </div>
              <div class="scene-tile-status">
                ${isActive ? '<span class="scene-tile-badge active"><span class="scene-pulse-dot"></span>เปิดอยู่</span>' : (isCustom ? '<span class="scene-tile-badge custom">โหมดฉัน</span>' : '')}
                ${isCustom ? `<button type="button" class="scene-tile-edit-btn" aria-label="แก้ไขโหมด ${sc.name}" onclick="event.stopPropagation(); window.appAPI.openSceneBuilder('${sc.id}')"><i class="ph-bold ph-pencil-simple"></i></button>` : ''}
              </div>
            </div>
            <div class="scene-tile-info">
              <div class="scene-tile-name">${sc.name}</div>
              <div class="scene-tile-summary">${summary}</div>
            </div>
          </div>
        `;
      }).join('');
    }

    // 3. Automations & Routines List (1-tap toggle)
    if (autoList && state.automations) {
      autoList.innerHTML = state.automations.map((auto) => `
        <div class="automation-card ${auto.enabled ? 'is-enabled' : ''}">
          <div class="automation-icon-wrap">
            <i class="ph-bold ${auto.icon}"></i>
          </div>
          <div class="automation-info">
            <div class="automation-name">${auto.name}</div>
            <div class="automation-schedule"><i class="ph-bold ph-clock"></i> ${auto.schedule}</div>
            <div class="automation-desc">${auto.desc}</div>
          </div>
          <div class="automation-action">
            <button class="switch-control ${auto.enabled ? 'active' : ''}"
                    role="switch"
                    aria-checked="${auto.enabled}"
                    aria-label="เปิดหรือปิด ${auto.name}"
                    onclick="window.appAPI.toggleAutomation('${auto.id}')">
            </button>
          </div>
        </div>
      `).join('');
    }
  }

  function toggleAutomation(autoId) {
    const auto = state.automations.find((a) => a.id === autoId);
    if (!auto) return;
    auto.enabled = !auto.enabled;
    showToast(`${auto.name}: ${auto.enabled ? 'เปิดการทำงานอัตโนมัติแล้ว' : 'ปิดการทำงานแล้ว'}`, 'info');
    renderScenesTab();
  }

  function deleteCustomScene(sceneId) {
    const scene = state.customScenes.find((s) => s.id === sceneId);
    if (!scene) return;
    state.customScenes = state.customScenes.filter((s) => s.id !== sceneId);
    if (state.activeScenario === sceneId) state.activeScenario = 'arrive';
    showToast(`ลบโหมด '${scene.name}' แล้ว`, 'info');
    renderScenesTab();
    renderScenariosRail();
    renderControllerState();
  }

  function deactivateScenario() {
    state.activeScenario = null;
    showToast('ปิดการทำงานของโหมดแล้ว', 'info');
    renderSecurity();
    renderDeviceCards();
    renderControllerState();
    renderScenariosRail();
    renderScenesTab();
  }

  let sceneManageTrigger = null;
  function openSceneManage() {
    const modal = document.getElementById('sceneManageModal');
    const list = document.getElementById('sceneManageList');
    if (!modal || !list) return;
    sceneManageTrigger = document.activeElement;
    list.innerHTML = `
      ${getAllScenes().map((sc) => `
        <button type="button" class="scene-manage-item" data-manage-scene="${sc.id}">
          <span class="scene-manage-icon"><i class="ph-bold ${sc.icon}"></i></span>
          <span class="scene-manage-copy">
            <span class="scene-manage-name">${sc.name}</span>
          </span>
          <span class="scene-manage-edit"><i class="ph-bold ph-pencil-simple" aria-hidden="true"></i>แก้ไข</span>
        </button>`).join('')}
      <button type="button" class="scene-manage-item scene-manage-add" id="manageAddScene">
        <span class="scene-manage-icon"><i class="ph-bold ph-plus-circle"></i></span>
        <span class="scene-manage-copy"><span class="scene-manage-name">สร้างโหมดใหม่</span></span>
      </button>`;
    list.querySelectorAll('[data-manage-scene]').forEach((btn) => btn.addEventListener('click', () => {
      const id = btn.dataset.manageScene;
      closeSceneManage();
      if (state.scenarioActions[id]) openScenarioSettings(id);
      else openSceneBuilder(id);
    }));
    list.querySelector('#manageAddScene')?.addEventListener('click', () => {
      closeSceneManage();
      openSceneBuilder();
    });
    modal.classList.add('open');
    lockScroll();
    modal.querySelector('.modal-sheet')?.addEventListener('animationend', () => {
      list.querySelector('button')?.focus({ preventScroll: true });
    }, { once: true });
  }

  function closeSceneManage() {
    closeModalAnimated('sceneManageModal', () => {
      unlockScroll();
      sceneManageTrigger?.focus();
      sceneManageTrigger = null;
    });
  }

  function trapSceneManageFocus(event) {
    const modal = document.getElementById('sceneManageModal');
    if (!modal?.classList.contains('open')) return;
    if (event.key === 'Escape') { event.preventDefault(); closeSceneManage(); return; }
    if (event.key !== 'Tab') return;
    const focusable = [...modal.querySelectorAll('button')].filter((el) => !el.disabled && el.getClientRects().length > 0);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  function openSceneBuilder(sceneId) {
    const modal = document.getElementById('sceneBuilderModal');
    const list = document.getElementById('sceneBuilderList');
    if (!modal || !list) return;
    sceneBuilderTrigger = document.activeElement;
    const editing = sceneId ? state.customScenes.find((s) => s.id === sceneId) : null;
    const draft = editing
      ? { ...editing.actions }
      : { hallway: false, livingRoom: false, ac: false, clearAlert: false, security: false, brightness: 60 };
    let selectedIcon = editing ? editing.icon : sceneIconOptions[0];
    document.getElementById('sceneBuilderTitle').textContent = editing ? 'แก้ไขโหมด' : 'สร้างโหมดใหม่';

    list.innerHTML = `
      <label class="scenario-editor-row"><span><strong>ชื่อโหมด</strong></span><input type="text" class="scene-name-input" id="sceneNameInput" maxlength="20" value="${editing ? editing.name : ''}" placeholder="เช่น อ่านหนังสือก่อนนอน"></label>
      <div class="scenario-editor-row scene-icon-row">
        <strong>ไอคอน</strong>
        <div class="scene-icon-picker" role="group" aria-label="เลือกไอคอนโหมด">
          ${sceneIconOptions.map((ic) => `<button type="button" class="scene-icon-option${selectedIcon === ic ? ' selected' : ''}" data-scene-icon="${ic}" aria-pressed="${selectedIcon === ic}" aria-label="ไอคอน ${ic}"><i class="ph-bold ${ic}"></i></button>`).join('')}
        </div>
      </div>
      <div class="scene-action-preview"></div>
      <div class="scenario-editor-list">
        ${sceneActionRows().map((row) => `<label class="scenario-editor-row"><span><strong>${row.label}</strong><small>${row.sub}</small></span><input type="checkbox" data-scene-key="${row.key}" ${draft[row.key] ? 'checked' : ''}><i class="scenario-toggle" aria-hidden="true"></i></label>`).join('')}
        <label class="scenario-editor-row scenario-range-row"><span><strong>ความสว่างไฟ</strong><small><output id="sceneBrightnessValue">${draft.brightness}%</output></small></span><input type="range" min="0" max="100" step="10" value="${draft.brightness}" data-scene-key="brightness"></label>
      </div>
      <button type="button" class="add-device-submit" id="saveSceneBtn">${editing ? 'บันทึกการแก้ไข' : 'สร้างโหมด'}</button>
      ${editing ? '<button type="button" class="scene-delete-btn" id="deleteSceneBtn"><i class="ph-bold ph-trash"></i> ลบโหมดนี้</button>' : ''}`;

    list.querySelectorAll('[data-scene-icon]').forEach((btn) => btn.addEventListener('click', () => {
      selectedIcon = btn.dataset.sceneIcon;
      list.querySelectorAll('[data-scene-icon]').forEach((b) => {
        b.classList.toggle('selected', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
    }));

    updateSceneActionPreview(list);
    list.querySelectorAll('input[data-scene-key]').forEach((input) => input.addEventListener('input', () => {
      const key = input.dataset.sceneKey;
      draft[key] = input.type === 'checkbox' ? input.checked : Number(input.value);
      if (key === 'brightness') list.querySelector('#sceneBrightnessValue').textContent = `${draft[key]}%`;
      updateSceneActionPreview(list);
    }));

    list.querySelector('#saveSceneBtn')?.addEventListener('click', () => {
      const nameInput = list.querySelector('#sceneNameInput');
      const name = (nameInput?.value || '').trim();
      if (!name) {
        showToast('กรุณาตั้งชื่อโหมดก่อนบันทึก', 'warning');
        nameInput?.focus();
        return;
      }
      if (editing) {
        editing.name = name;
        editing.icon = selectedIcon;
        editing.actions = { ...draft };
        showToast(`แก้ไขโหมด '${name}' แล้ว`, 'success');
      } else {
        state.customScenes.push({ id: `custom-${Date.now()}`, name, icon: selectedIcon, actions: { ...draft } });
        addActivity(`สร้างโหมดใหม่ '${name}'`, 'automation');
        showToast(`สร้างโหมด '${name}' แล้ว`, 'success');
      }
      closeSceneBuilder();
      renderScenariosRail();
      renderScenesTab();
    });

    list.querySelector('#deleteSceneBtn')?.addEventListener('click', () => {
      if (!editing) return;
      state.customScenes = state.customScenes.filter((s) => s.id !== editing.id);
      if (state.activeScenario === editing.id) state.activeScenario = 'arrive';
      showToast(`ลบโหมด '${editing.name}' แล้ว`, 'info');
      closeSceneScreenAfterDelete();
    });

    modal.classList.add('open');
    lockScroll();
    modal.querySelector('.modal-sheet')?.addEventListener('animationend', () => {
      list.querySelector('#sceneNameInput')?.focus({ preventScroll: true });
    }, { once: true });
  }

  function closeSceneScreenAfterDelete() {
    closeSceneBuilder();
    renderScenariosRail();
  }

  function closeSceneBuilder() {
    closeModalAnimated('sceneBuilderModal', () => {
      unlockScroll();
      sceneBuilderTrigger?.focus();
      sceneBuilderTrigger = null;
    });
  }

  function trapSceneBuilderFocus(event) {
    const modal = document.getElementById('sceneBuilderModal');
    if (!modal?.classList.contains('open')) return;
    if (event.key === 'Escape') { event.preventDefault(); closeSceneBuilder(); return; }
    if (event.key !== 'Tab') return;
    const focusable = [...modal.querySelectorAll('button, input, [tabindex]:not([tabindex="-1"])')].filter(el => !el.disabled && el.getClientRects().length > 0);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  function cycleCameraConnectionStatus(cameraId) {
    const cam = state.cameras.list.find(c => c.id === cameraId);
    if (!cam) return;
    const cycle = { online: 'loading', loading: 'offline', offline: 'error', error: 'online' };
    cam.connectionStatus = cycle[cam.connectionStatus] || 'online';
    if (cam.connectionStatus === 'loading') {
      setTimeout(() => {
        if (cam.connectionStatus === 'loading') {
          cam.connectionStatus = 'online';
          renderCameraWall();
          renderCamera();
          renderDeviceCards();
          renderControllerState();
          const control = document.getElementById('cameraControlScreen');
          if (control && !control.hidden) openCameraControl(cam.id, true);
        }
      }, 1500);
    }
    renderCameraWall();
    renderCamera();
    renderDeviceCards();
    renderControllerState();
    const control = document.getElementById('cameraControlScreen');
    if (control && !control.hidden) openCameraControl(cam.id, true);
  }

  // --- 6. STATE ACTIONS ---

  function setLanguage(language) {
    state.language = language;
    document.documentElement.lang = language;
    renderGlobalMenu();
    renderSettings();
  }

  function setTheme(theme) {
    state.theme = theme;
    const chassis = document.getElementById('mobileAppChassis');
    const btnL = document.getElementById('ctrlThemeLight');
    const btnD = document.getElementById('ctrlThemeDark');
    const isDark = theme === 'dark';

    if (!isDark) {
      if (chassis) chassis.className = 'mobile-chassis theme-light';
      btnL?.classList.add('active');
      btnD?.classList.remove('active');
      const metaCs = document.querySelector('meta[name="color-scheme"]');
      if (metaCs) metaCs.content = 'only light';
    } else {
      if (chassis) chassis.className = 'mobile-chassis theme-dark';
      btnD?.classList.add('active');
      btnL?.classList.remove('active');
      const metaCs = document.querySelector('meta[name="color-scheme"]');
      if (metaCs) metaCs.content = 'only dark';
    }

    // Immediately sync all open/closed hamburger theme switch toggles and icons
    document.querySelectorAll('[data-menu-theme-toggle]').forEach(toggle => {
      toggle.classList.toggle('active', isDark);
      toggle.setAttribute('aria-checked', String(isDark));
      const row = toggle.closest('.global-menu-preference-row');
      const icon = row?.querySelector('.global-menu-preference-label i');
      if (icon) {
        icon.className = isDark ? 'ph-bold ph-moon' : 'ph-bold ph-sun';
      }
    });

    renderSettings();
    renderControllerState();
  }

  function toggleSecurityHealth() {
    state.securityHealthIssue = !state.securityHealthIssue;
    renderSecurity();
    renderControllerState();
  }

  function toggleSensor(sensorKey) {
    const s = state.sensors[sensorKey];
    s.open = !s.open;
    const btn = document.getElementById(sensorKey === 'frontDoor' ? 'ctrlDoorBtn' : 'ctrlWindowBtn');
    if (btn) {
      btn.textContent = s.open ? 'เปิดอยู่ (เตือน)' : 'ปิดสนิท (ปกติ)';
      btn.classList.toggle('danger-active', s.open);
    }
    addActivity(`${s.name} ${s.open ? 'เปิด' : 'ปิด'}`, 'security');
    renderSecurity();
    renderDeviceCards();
    renderControllerState();
  }

  function triggerMotion() {
    state.motion.alertActive = true;
    state.motion.acknowledged = false;
    state.motion.timestamp = new Date();
    addActivity(`ตรวจพบการเคลื่อนไหวที่ ${state.motion.location}`, 'security');
    renderSecurity();
    renderControllerState();
  }

  function acknowledgeMotion() {
    if (!state.motion.alertActive) return;
    state.motion.acknowledged = true;
    addActivity('ผู้ใช้รับทราบสัญญาณเตือนการเคลื่อนไหวแล้ว', 'security');
    renderSecurity();
    renderControllerState();
  }

  function toggleLight(lightKey) {
    const l = state.lights[lightKey];
    l.on = !l.on;
    const btn = document.getElementById(lightKey === 'hallway' ? 'ctrlHallwayBtn' : 'ctrlLivingLightBtn');
    if (btn) {
      btn.textContent = l.on ? 'เปิด' : 'ปิด';
      btn.classList.toggle('active', l.on);
    }
    addActivity(`${l.name} ถูกเปลี่ยนเป็น ${l.on ? 'เปิด' : 'ปิด'}`, 'energy');
    renderSecurity();
    renderDeviceCards();
    renderControllerState();
  }

  function setBrightness(lightKey, val) {
    state.lights[lightKey].brightness = parseInt(val, 10);
    const label = document.getElementById(lightKey === 'hallway' ? 'ctrlHallwayBrightTxt' : 'ctrlLivingBrightTxt');
    if (label) label.textContent = `${val}%`;
    const range = document.getElementById(lightKey === 'hallway' ? 'ctrlHallwayRange' : 'ctrlLivingRange');
    if (range) range.style.setProperty('--range-progress', `${val}%`);
    renderDeviceCards();
    renderControllerState();
  }

  function setColorTemp(lightKey, val) {
    state.lights[lightKey].colorTemp = val;
    addActivity(`ปรับโทนแสง ${state.lights[lightKey].name} เป็น ${val}`, 'energy');
    openLightDetail(lightKey);
  }

  function toggleRemote(remoteKey) {
    const r = state.remotes[remoteKey];
    r.power = !r.power;
    addActivity(`${r.name} ถูกเปลี่ยนสถานะเป็น ${r.power ? 'เปิด' : 'ปิด'}`, 'energy');
    renderSecurity();
    renderDeviceCards();
    renderControllerState();
  }

  function adjustTemp(delta) {
    const ac = state.remotes.livingAc;
    ac.temp = Math.min(30, Math.max(16, ac.temp + delta));
    const txt = document.getElementById('ctrlAcTempTxt');
    if (txt) txt.textContent = `${ac.temp}°C`;
    addActivity(`ปรับอุณหภูมิ ${ac.name} เป็น ${ac.temp}°C`, 'energy');
    renderSecurity();
    renderDeviceCards();
    renderControllerState();
  }

  function setAcMode(remoteId, mode) {
    state.remotes[remoteId].mode = mode;
    addActivity(`เปลี่ยนโหมด ${state.remotes[remoteId].name} เป็น ${mode}`, 'energy');
    renderSecurity();
    renderDeviceCards();
    renderControllerState();
    openAcDetail(remoteId);
  }

  function setScenario(sc) {
    const scenario = scenarioDefinitions.find(item => item.id === sc) || state.customScenes.find(item => item.id === sc);
    const actions = state.scenarioActions[sc] || (scenario ? scenario.actions : null);
    if (!scenario || !actions) return;

    const chip = document.getElementById(`sc-${sc}`);
    if (chip) {
      chip.classList.add('is-activating');
      setTimeout(() => chip.classList.remove('is-activating'), 1200);
    }

    document.querySelectorAll('.scenario-chip').forEach(b => {
      const active = b.id === `sc-${sc}`;
      b.classList.toggle('active', active);
      b.querySelector('.scenario-chip-main')?.setAttribute('aria-pressed', String(active));
    });
    state.lights.hallway.on = actions.hallway;
    state.lights.livingRoom.on = actions.livingRoom;
    state.lights.livingRoom.brightness = actions.brightness;
    state.remotes.livingAc.power = actions.ac;
    if (actions.clearAlert) acknowledgeMotion();
    state.securityHealthIssue = actions.security;
    state.activeScenario = sc;
    addActivity(`เปิดใช้งานโหมด '${scenario.name}'`, 'automation');
    showToast(`เปิดใช้งาน '${scenario.name}' แล้ว`, 'safe');
    renderSecurity();
    renderDeviceCards();
    renderControllerState();
    renderScenesTab();
  }

  function switchTab(tabId) {
    closeFullscreenOnboarding();
    closeServiceDetail();
    closeCameraWall();
    closeHelpCenter();
    state.activeTab = tabId;
    document.querySelectorAll('.tab-nav-btn').forEach(btn => {
      const isActive = btn.getAttribute('data-tab') === tabId;
      btn.classList.toggle('active', isActive);
      if (isActive) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
      const icon = btn.querySelector('i');
      if (icon) {
        icon.classList.toggle('ph-fill', isActive);
        icon.classList.toggle('ph', !isActive);
      }
    });

    document.querySelectorAll('.tab-pane').forEach(pane => {
      pane.classList.toggle('active', pane.id === `pane-${tabId}`);
    });

    if (tabId === 'ai') {
      renderAiChatHistory();
    }
    if (tabId === 'scenes') {
      renderScenesTab();
    }
  }

  // --- 7. EVENT BINDINGS ---
  function initEventListeners() {
    // Theme Switch
    document.getElementById('ctrlThemeLight')?.addEventListener('click', () => setTheme('light'));
    document.getElementById('ctrlThemeDark')?.addEventListener('click', () => setTheme('dark'));

    // Home Name
    document.getElementById('ctrlHomeNameInput')?.addEventListener('input', (e) => {
      state.homeName = e.target.value || 'บ้านของฉัน';
      renderHeader();
    });

    // Global menu
    document.getElementById('menuButton')?.addEventListener('click', openGlobalMenu);
    document.getElementById('closeGlobalMenuBtn')?.addEventListener('click', closeGlobalMenu);
    document.getElementById('whyTruexHelpBtn')?.addEventListener('click', openHelpCenter);
    document.getElementById('whyTruexLearnMoreBtn')?.addEventListener('click', openHelpCenter);
    document.getElementById('globalMenu')?.addEventListener('click', (event) => {
      if (event.target === event.currentTarget) closeGlobalMenu();
    });
    document.querySelector('.app-home-selector')?.addEventListener('click', openHomeSelector);
    document.getElementById('homeSelectorModal')?.addEventListener('click', (event) => {
      if (event.target === event.currentTarget) closeHomeSelector();
    });
    document.addEventListener('keydown', trapHomeSelectorFocus);
    document.getElementById('globalMenuContent')?.addEventListener('click', (event) => {
      const actionButton = event.target.closest('[data-menu-action]');
      const tabButton = event.target.closest('[data-menu-tab]');
      const languageButton = event.target.closest('[data-menu-language]');
      const themeToggle = event.target.closest('[data-menu-theme-toggle]');
      if (languageButton) {
        setLanguage(languageButton.dataset.menuLanguage);
      } else if (themeToggle) {
        setTheme(state.theme === 'dark' ? 'light' : 'dark');
      } else if (actionButton?.dataset.menuAction === 'login-trueid') {
        closeGlobalMenuDirect();
        applySimulationPreset('firstLogin');
      } else if (actionButton?.dataset.menuAction === 'guest-add-device') {
        closeGlobalMenuDirect();
        state.pendingPairingMethod = 'scan';
        openAuthGuard('คุณยังไม่ได้เข้าสู่ระบบ กรุณาเข้าสู่ระบบด้วย TrueID เพื่อเริ่มเชื่อมต่อและบันทึกอุปกรณ์ของคุณ');
      } else if (actionButton?.dataset.menuAction === 'guest-manage-home') {
        closeGlobalMenuDirect();
        openAuthGuard('คุณยังไม่ได้เข้าสู่ระบบ กรุณาเข้าสู่ระบบด้วย TrueID เพื่อจัดการบ้านและเชิญสมาชิกครอบครัว');
      } else if (actionButton?.dataset.menuAction === 'add-device') {
        closeGlobalMenuDirect();
        handleAddDeviceRequest('scan');
      } else if (actionButton?.dataset.menuAction === 'open-home-selector') {
        closeGlobalMenuDirect();
        openHomeSelector();
      } else if (actionButton?.dataset.menuAction === 'logout') {
        closeGlobalMenuDirect();
        applySimulationPreset('initial');
        showToast('ออกจากระบบเรียบร้อยแล้ว', 'info');
      } else if (actionButton?.dataset.menuAction === 'open-settings') {
        closeGlobalMenuDirect();
        openSettingsScreen();
      } else if (actionButton?.dataset.menuAction === 'consent-settings') {
        closeGlobalMenuDirect();
        openConsentScreen();
      } else if (actionButton?.dataset.menuAction === 'help-center') {
        closeGlobalMenuDirect();
        openHelpCenter();
      } else if (actionButton?.dataset.menuAction === 'subscription') {
        closeGlobalMenuDirect();
        openSubscriptionPage();
      } else if (tabButton?.dataset.menuTab) {
        closeGlobalMenuDirect();
        switchTab(tabButton.dataset.menuTab);
      }
    });
    document.addEventListener('keydown', trapGlobalMenuFocus);

    // Notification Center bindings
    document.getElementById('btnNotifications')?.addEventListener('click', openNotifications);
    document.getElementById('closeNotiBtn')?.addEventListener('click', closeNotifications);
    document.getElementById('notificationsModal')?.addEventListener('click', (event) => {
      if (event.target === event.currentTarget) closeNotifications();
    });
    document.addEventListener('keydown', trapNotificationsFocus);

    document.querySelectorAll('#notificationsModal .noti-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('#notificationsModal .noti-pill').forEach(p => {
          p.classList.remove('active');
          p.setAttribute('aria-selected', 'false');
        });
        pill.classList.add('active');
        pill.setAttribute('aria-selected', 'true');
        activeNotiFilter = pill.dataset.notiFilter;
        renderNotifications();
      });
    });

    // Auth Guard Modal bindings
    document.getElementById('authGuardLoginBtn')?.addEventListener('click', () => {
      const pendingMethod = state.pendingPairingMethod;
      state.pendingPairingMethod = null;
      closeAuthGuard();
      applySimulationPreset('firstLogin');
      if (pendingMethod) {
        openAddDevice();
        selectPairingMethod(pendingMethod);
      }
    });
    document.getElementById('authGuardCancelBtn')?.addEventListener('click', closeAuthGuard);
    document.getElementById('authGuardModal')?.addEventListener('click', (event) => {
      if (event.target === event.currentTarget) closeAuthGuard();
    });
    document.addEventListener('keydown', trapAuthGuardFocus);
    document.addEventListener('keydown', trapFullscreenOnboardingFocus);

    // Multi-Alert 4 Designs & Simulation Controller
    document.getElementById('ctrlStylePill')?.addEventListener('click', () => setAlertStyle('pill'));
    document.getElementById('ctrlStyleChips')?.addEventListener('click', () => setAlertStyle('chips'));
    document.getElementById('ctrlStyleStack')?.addEventListener('click', () => setAlertStyle('stack'));
    document.getElementById('ctrlStyleMarquee')?.addEventListener('click', () => setAlertStyle('marquee'));

    document.getElementById('ctrlAlertSimMulti')?.addEventListener('click', () => setAlertSimulationMode('multi'));
    document.getElementById('ctrlAlertSimSingle')?.addEventListener('click', () => setAlertSimulationMode('single'));
    document.getElementById('ctrlAlertSimNone')?.addEventListener('click', () => setAlertSimulationMode('none'));

    // Digital Service Camera Upsell 3 Designs Controller
    document.getElementById('ctrlCamUpsellBar')?.addEventListener('click', () => setCameraUpsellStyle('bar'));
    document.getElementById('ctrlCamUpsellPill')?.addEventListener('click', () => setCameraUpsellStyle('pill'));
    document.getElementById('ctrlCamUpsellStrip')?.addEventListener('click', () => setCameraUpsellStyle('strip'));
    document.getElementById('ctrlCamUpsellNone')?.addEventListener('click', () => setCameraUpsellStyle('none'));

    // Mini-Apps Simulation Controller bindings
    document.getElementById('ctrlMiniAppPlacementShelf')?.addEventListener('click', () => setMiniAppPlacement('shelf'));
    document.getElementById('ctrlMiniAppPlacementDocked')?.addEventListener('click', () => setMiniAppPlacement('docked'));

    document.getElementById('ctrlMiniAppPresetMixed')?.addEventListener('click', () => setMiniAppCustomerProfile('mixed'));
    document.getElementById('ctrlMiniAppPresetAll')?.addEventListener('click', () => setMiniAppCustomerProfile('all'));
    document.getElementById('ctrlMiniAppPresetNone')?.addEventListener('click', () => setMiniAppCustomerProfile('none'));
    document.getElementById('ctrlToggleSecSub')?.addEventListener('click', () => toggleMiniAppSubscription('ai-security'));
    document.getElementById('ctrlTogglePetSub')?.addEventListener('click', () => toggleMiniAppSubscription('ai-pet'));
    document.getElementById('ctrlLaunchSecMiniApp')?.addEventListener('click', () => openMiniApp('ai-security'));
    document.getElementById('ctrlLaunchPetMiniApp')?.addEventListener('click', () => openMiniApp('ai-pet'));
    document.getElementById('ctrlLaunchElderMiniApp')?.addEventListener('click', () => openMiniApp('ai-elderly'));

    // Section 05.3: Favorite Devices Bento & Camera Waterfall bindings
    document.getElementById('ctrlFavLayoutBento')?.addEventListener('click', () => setFavoriteLayoutMode('bento'));
    document.getElementById('ctrlFavLayoutClassic')?.addEventListener('click', () => setFavoriteLayoutMode('classic'));
    document.getElementById('ctrlFavPreset1')?.addEventListener('click', () => setFavoritePreset('1'));
    document.getElementById('ctrlFavPreset3')?.addEventListener('click', () => setFavoritePreset('3'));
    document.getElementById('ctrlFavPreset5')?.addEventListener('click', () => setFavoritePreset('5'));
    document.getElementById('ctrlFavPreset10')?.addEventListener('click', () => setFavoritePreset('10'));
    document.getElementById('ctrlFavRandomize')?.addEventListener('click', () => randomizeFavoriteDevices());
    document.getElementById('ctrlWaterfallTier1')?.addEventListener('click', () => setCameraWaterfallTier(1));
    document.getElementById('ctrlWaterfallTier2')?.addEventListener('click', () => setCameraWaterfallTier(2));
    document.getElementById('ctrlWaterfallTier3')?.addEventListener('click', () => setCameraWaterfallTier(3));
    document.getElementById('ctrlWaterfallTier4')?.addEventListener('click', () => setCameraWaterfallTier(4));
    document.getElementById('ctrlWaterfallTier5')?.addEventListener('click', () => setCameraWaterfallTier(5));
    document.getElementById('ctrlAdvanceWaterfall')?.addEventListener('click', () => advanceCameraWaterfall());

    // Mini-App Modal bindings
    document.getElementById('closeMiniAppBtn')?.addEventListener('click', closeMiniApp);
    document.getElementById('miniAppActionRefresh')?.addEventListener('click', () => {
      showToast('รีเฟรชข้อมูลมินิแอปเรียบร้อย', 'success');
    });
    document.addEventListener('keydown', trapMiniAppFocus);

    // Global dismiss for compact camera dropdown
    const closeCompactDropdown = () => {
      const dd = document.getElementById('camCompactDropdown');
      const trigger = document.getElementById('camCompactTriggerBtn');
      if (dd && !dd.hidden) {
        dd.hidden = true;
        trigger?.classList.remove('is-open');
        trigger?.setAttribute('aria-expanded', 'false');
      }
    };
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#appCamCompactSelector') && !e.target.closest('#camCompactDropdown')) {
        closeCompactDropdown();
      }
    });
    document.querySelector('.app-scroll-body')?.addEventListener('scroll', closeCompactDropdown, { passive: true });
    window.addEventListener('resize', closeCompactDropdown, { passive: true });

    document.getElementById('closeAlertHubBtn')?.addEventListener('click', closeAlertHubModal);
    document.getElementById('alertHubModal')?.addEventListener('click', (event) => {
      if (event.target === event.currentTarget) closeAlertHubModal();
    });
    document.querySelectorAll('#alertHubFilterRail [data-hub-filter]').forEach(pill => {
      pill.addEventListener('click', () => {
        renderAlertHubContent(pill.dataset.hubFilter);
      });
    });
    document.getElementById('btnAckAllAlerts')?.addEventListener('click', () => {
      closeAlertHubModal();
      setAlertSimulationMode('none');
      showToast('รับทราบทั้งหมดแล้ว', 'safe');
    });
    document.getElementById('btnEmergencyCall')?.addEventListener('click', () => {
      showToast('กำลังต่อสายฉุกเฉิน 191...', 'alert');
    });

    // Quick Clip Modal bindings (Playback Evidence Actions)
    document.getElementById('closeQuickClipBtn')?.addEventListener('click', closeQuickClipModal);
    document.getElementById('quickClipModal')?.addEventListener('click', (event) => {
      if (event.target === event.currentTarget) closeQuickClipModal();
    });
    document.getElementById('btnClipFullscreen')?.addEventListener('click', (e) => {
      e.stopPropagation();
      openClipTheaterModal();
    });
    document.getElementById('quickClipVideoScreen')?.addEventListener('click', () => {
      openClipTheaterModal();
    });
    document.getElementById('btnClipDownload')?.addEventListener('click', () => {
      showToast('กำลังดาวน์โหลดคลิปเหตุการณ์ 15s ลงเครื่อง...', 'info');
      setTimeout(() => {
        showToast('บันทึกคลิปหลักฐานเรียบร้อยแล้ว (TrueX_Clip.mp4)', 'success');
      }, 900);
    });
    document.getElementById('btnClipShare')?.addEventListener('click', () => {
      showToast('สร้างลิงก์แชร์หลักฐานเหตุการณ์แล้ว', 'info');
    });
    document.getElementById('btnClipLive')?.addEventListener('click', () => {
      if (activeQuickClipEvent?.cameraId) state.cameras.activeId = activeQuickClipEvent.cameraId;
      closeQuickClipModal();
      closeAlertHubModal();
      openCameraControl();
      showToast('สลับเข้าสู่โหมดดูกล้องสด Real-time', 'info');
    });

    // Theater Mode Modal bindings
    document.getElementById('closeTheaterBtn')?.addEventListener('click', closeClipTheaterModal);
    document.getElementById('clipTheaterModal')?.addEventListener('click', (event) => {
      if (event.target === event.currentTarget) closeClipTheaterModal();
    });
    document.getElementById('theaterZoomToggleBtn')?.addEventListener('click', toggleTheaterZoom);
    document.getElementById('theaterViewport')?.addEventListener('dblclick', toggleTheaterZoom);
    document.getElementById('theaterRotateBtn')?.addEventListener('click', () => {
      const vp = document.getElementById('theaterViewport');
      if (vp) {
        vp.classList.toggle('is-fullscreen-fit');
        showToast(vp.classList.contains('is-fullscreen-fit') ? 'สลับเป็นโหมดขยายเต็มสัดส่วน (Fill View)' : 'สลับเป็นโหมดพอดีจอ (Fit 16:9)', 'info');
      }
    });
    document.getElementById('theaterNativeFullscreenBtn')?.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
        showToast('เปิดโหมดเต็มจอระดับหน้าจอ (Fullscreen)', 'info');
      } else {
        document.exitFullscreen?.().catch(() => {});
        showToast('ออกจากโหมดเต็มจอ', 'info');
      }
    });
    document.addEventListener('fullscreenchange', () => {
      const fsIcon = document.getElementById('theaterNativeFsIcon');
      const fsBtn = document.getElementById('theaterNativeFullscreenBtn');
      if (document.fullscreenElement) {
        if (fsIcon) fsIcon.className = 'ph-bold ph-arrows-in';
        if (fsBtn) fsBtn.classList.add('active');
      } else {
        if (fsIcon) fsIcon.className = 'ph-bold ph-arrows-out';
        if (fsBtn) fsBtn.classList.remove('active');
      }
    });
    document.getElementById('theaterPlayFab')?.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleTheaterPlayback();
    });
    document.getElementById('theaterTogglePlayBtn')?.addEventListener('click', toggleTheaterPlayback);
    document.getElementById('theaterRewindBtn')?.addEventListener('click', () => seekTheater(-5));
    document.getElementById('theaterForwardBtn')?.addEventListener('click', () => seekTheater(5));
    document.getElementById('theaterSpeedBtn')?.addEventListener('click', cycleTheaterSpeed);
    
    document.getElementById('theaterTimelineBar')?.addEventListener('click', (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const ratio = Math.max(0, Math.min(1, clickX / rect.width));
      theaterCurrentSeconds = ratio * theaterTotalDuration;
      updateTheaterTimelineUI();
    });

    document.getElementById('theaterSnapshotBtn')?.addEventListener('click', () => {
      const viewport = document.getElementById('theaterViewport');
      if (viewport) {
        viewport.style.filter = 'brightness(2)';
        setTimeout(() => { viewport.style.filter = ''; }, 120);
      }
      showToast('จับภาพนิ่งหลักฐาน AI ชัดเจน 2K เรียบร้อยแล้ว (TrueX_Snapshot.jpg)', 'success');
    });
    document.getElementById('theaterDownloadBtn')?.addEventListener('click', () => {
      showToast('กำลังดาวน์โหลดคลิปเหตุการณ์ความละเอียดสูง...', 'info');
      setTimeout(() => {
        showToast('บันทึกคลิปหลักฐานเรียบร้อยแล้ว (TrueX_Clip_2K.mp4)', 'success');
      }, 800);
    });
    document.getElementById('theaterShareBtn')?.addEventListener('click', () => {
      showToast('สร้างลิงก์แชร์หลักฐานเหตุการณ์พร้อม AI Tag แล้ว', 'info');
    });
    document.getElementById('theaterLiveBtn')?.addEventListener('click', () => {
      if (activeQuickClipEvent?.cameraId) state.cameras.activeId = activeQuickClipEvent.cameraId;
      closeClipTheaterModal();
      closeQuickClipModal();
      closeAlertHubModal();
      openCameraControl();
      showToast('สลับเข้าสู่โหมดดูกล้องสด Real-time', 'info');
    });

    // Add Device flow (Guarded in Initial State)
    document.getElementById('btnAddDeviceQuick')?.addEventListener('click', () => handleAddDeviceRequest('scan'));
    document.getElementById('btnAddDevice')?.addEventListener('click', () => handleAddDeviceRequest('scan'));
    document.querySelectorAll('.pairing-method').forEach((button) => {
      button.addEventListener('click', () => selectPairingMethod(button.dataset.pairing));
    });
    document.getElementById('addDeviceType')?.addEventListener('change', (e) => updateSuggestedDeviceName(e.target.value));
    document.getElementById('addDeviceForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      addDevice(
        document.getElementById('addDeviceType').value,
        document.getElementById('addDeviceName').value,
        document.getElementById('addDeviceRoom').value
      );
    });
    document.addEventListener('keydown', trapAddDeviceFocus);
    document.addEventListener('keydown', trapModalFocus);
    document.addEventListener('keydown', trapDeviceDetailFocus);
    document.getElementById('editHomeWidgetsBtn')?.addEventListener('click', openWidgetSettings);
    document.querySelectorAll('[data-pairing-start]').forEach((button) => {
      button.addEventListener('click', () => {
        handleAddDeviceRequest(button.dataset.pairingStart);
      });
    });
    document.getElementById('closeWidgetSettingsBtn')?.addEventListener('click', closeWidgetSettings);
    document.getElementById('doneWidgetSettingsBtn')?.addEventListener('click', closeWidgetSettings);

    // Full-Screen Onboarding bindings
    document.getElementById('fsoPrimaryBtn')?.addEventListener('click', nextFsoSlide);
    document.getElementById('fsoSkipBtn')?.addEventListener('click', finishFullscreenOnboarding);
    document.querySelectorAll('.fso-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        const slideNum = parseInt(dot.dataset.goSlide, 10);
        showFsoSlide(slideNum);
      });
    });

    // Touch swipe & arrow key navigation for Onboarding
    const fsoEl = document.getElementById('fullscreenOnboarding');
    let touchStartX = 0;
    let touchEndX = 0;
    fsoEl?.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    fsoEl?.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 40) {
        if (diff > 0) nextFsoSlide();
        else prevFsoSlide();
      }
    }, { passive: true });

    document.addEventListener('keydown', (e) => {
      if (fsoEl && !fsoEl.hidden) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          nextFsoSlide();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          prevFsoSlide();
        } else if (e.key === 'Escape') {
          e.preventDefault();
          finishFullscreenOnboarding();
        }
      }
    });

    // Help Center screen
    document.getElementById('closeHelpCenterBtn')?.addEventListener('click', closeHelpCenter);
    document.getElementById('closeSubscriptionBtn')?.addEventListener('click', closeSubscriptionPage);
    document.getElementById('closeServiceHomeBtn')?.addEventListener('click', closeServiceHome);
    document.addEventListener('keydown', trapHelpCenterFocus);
    document.addEventListener('keydown', trapSubscriptionFocus);

    // Digital Service dedicated screen
    document.getElementById('closeServiceDetailBtn')?.addEventListener('click', closeServiceDetail);

    // Product List screen
    document.getElementById('closeProductListBtn')?.addEventListener('click', closeProductList);

    // Consent management screen
    document.getElementById('closeConsentBtn')?.addEventListener('click', closeConsentScreen);
    document.getElementById('consentBody')?.addEventListener('click', (event) => {
      const toggle = event.target.closest('[data-consent-toggle]');
      if (!toggle) return;
      const key = toggle.dataset.consentToggle;
      setConsentPref(key, !state.consentPrefs[key]);
    });
    document.addEventListener('keydown', trapConsentFocus);

    // Energy Detail screen
    document.getElementById('closeEnergyDetailBtn')?.addEventListener('click', closeEnergyDetail);

    // Settings screen
    document.getElementById('closeSettingsBtn')?.addEventListener('click', closeSettingsScreen);
    document.getElementById('settingsBody')?.addEventListener('click', (event) => {
      const toggle = event.target.closest('[data-settings-toggle]');
      if (toggle) {
        const key = toggle.dataset.settingsToggle;
        setNotificationPref(key, !state.notificationPrefs[key]);
        return;
      }
      const themeBtn = event.target.closest('[data-settings-theme]');
      if (themeBtn) {
        setTheme(themeBtn.dataset.settingsTheme);
        return;
      }
      const languageBtn = event.target.closest('[data-settings-language]');
      if (languageBtn) {
        setLanguage(languageBtn.dataset.settingsLanguage);
        return;
      }
      const action = event.target.closest('[data-settings-action]');
      if (!action) return;
      if (action.dataset.settingsAction === 'home') {
        openHomeSelector();
      } else if (action.dataset.settingsAction === 'invite') {
        showToast('ฟีเจอร์เชิญสมาชิกจะพร้อมใช้งานในเวอร์ชันถัดไป', 'info');
      } else if (action.dataset.settingsAction === 'help') {
        openHelpCenter();
      } else if (action.dataset.settingsAction === 'version') {
        showToast('TrueX Smart Living 1.0 (Prototype)', 'info');
      }
    });

    // Camera Wall
    document.getElementById('openCamWallHomeBtn')?.addEventListener('click', openCameraWall);
    document.getElementById('openCamWallDevicesBtn')?.addEventListener('click', openCameraWall);
    document.getElementById('closeCameraWallBtn')?.addEventListener('click', closeCameraWall);
    document.querySelectorAll('[data-wall-view]').forEach(button => {
      button.addEventListener('click', () => {
        cameraWallView = button.dataset.wallView;
        document.querySelectorAll('[data-wall-view]').forEach(item => item.classList.toggle('active', item === button));
        renderCameraWall();
      });
    });
    document.getElementById('cameraWallRotateBtn')?.addEventListener('click', event => {
      const button = event.currentTarget;
      const enabled = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(enabled));
      if (cameraWallRotateTimer) clearInterval(cameraWallRotateTimer);
      if (enabled) {
        cameraWallRotateTimer = setInterval(() => {
          const cameras = state.cameras.list.filter(camera => state.connectedDeviceIds.includes(camera.id));
          if (cameras.length) {
            state.cameras.activeId = cameras[(cameras.findIndex(camera => camera.id === state.cameras.activeId) + 1) % cameras.length].id;
            renderCameraWall();
          }
        }, 7000);
      }
    });
    document.addEventListener('keydown', trapCameraWallFocus);

    // Camera Control Screen
    document.getElementById('closeCameraControlBtn')?.addEventListener('click', closeCameraControl);
    document.addEventListener('keydown', trapCameraControlFocus);
    document.getElementById('camCtrlRecordBtn')?.addEventListener('click', () => {
      camCtrlRecording = !camCtrlRecording;
      updateRecUI();
      if (camCtrlRecording) {
        showToast('เริ่มบันทึกวิดีโอ', 'info');
        camCtrlRecTimer = setInterval(updateCamCtrlClock, 1000);
      } else {
        showToast('หยุดบันทึกแล้ว', 'success');
        clearInterval(camCtrlRecTimer); camCtrlRecTimer = null;
      }
    });
    document.getElementById('camCtrlSnapshotBtn')?.addEventListener('click', function() {
      const feed = document.querySelector('.cam-ctrl-feed');
      if (feed) {
        const flash = document.createElement('div');
        flash.className = 'cam-ctrl-snap-flash';
        feed.appendChild(flash);
        setTimeout(() => flash.remove(), 400);
      }
      showToast('บันทึกภาพหน้าจอแล้ว', 'success');
    });
    const pttBtn = document.getElementById('camCtrlPttBtn');
    if (pttBtn) {
      const pttStart = () => { pttBtn.classList.add('speaking'); };
      const pttStop = () => { pttBtn.classList.remove('speaking'); };
      pttBtn.addEventListener('mousedown', pttStart);
      pttBtn.addEventListener('mouseup', pttStop);
      pttBtn.addEventListener('mouseleave', pttStop);
      pttBtn.addEventListener('touchstart', pttStart, { passive: true });
      pttBtn.addEventListener('touchend', pttStop);
    }
    ['camCtrlNightBtn', 'camCtrlMotionBtn', 'camCtrlTrackBtn', 'camCtrlQualityBtn'].forEach(id => {
      document.getElementById(id)?.addEventListener('click', function() {
        const pressed = this.getAttribute('aria-pressed') === 'true';
        this.setAttribute('aria-pressed', String(!pressed));
      });
    });
    function applyFeedZoom() {
      const feedImg = document.getElementById('camCtrlFeedImg');
      if (feedImg) {
        feedImg.style.transition = 'transform 200ms var(--ease-out)';
        feedImg.style.transform = `scale(${camCtrlZoom})`;
      }
    }
    document.getElementById('ptzZoomIn')?.addEventListener('click', () => {
      camCtrlZoom = Math.min(camCtrlZoom + 0.5, 4.0);
      document.getElementById('ptzZoomLabel').textContent = `${camCtrlZoom.toFixed(1)}x`;
      applyFeedZoom();
    });
    document.getElementById('ptzZoomOut')?.addEventListener('click', () => {
      camCtrlZoom = Math.max(camCtrlZoom - 0.5, 1.0);
      document.getElementById('ptzZoomLabel').textContent = `${camCtrlZoom.toFixed(1)}x`;
      applyFeedZoom();
    });
    document.querySelectorAll('.ptz-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const feedImg = document.getElementById('camCtrlFeedImg');
        if (!feedImg) return;
        const dir = [...btn.classList].find(c => c.startsWith('ptz-'))?.replace('ptz-', '');
        const distance = 12 * camCtrlZoom;
        const offsets = { up: `0 -${distance}px`, down: `0 ${distance}px`, left: `-${distance}px 0`, right: `${distance}px 0` };
        feedImg.style.transition = 'transform 120ms ease-out';
        feedImg.style.transform = `scale(${camCtrlZoom}) translate(${offsets[dir] || '0 0'})`;
        setTimeout(() => { feedImg.style.transform = `scale(${camCtrlZoom})`; }, 150);
      });
    });
    document.getElementById('camCtrlFullscreenBtn')?.addEventListener('click', () => {
      closeCameraControl();
      openCameraWall();
    });
    document.getElementById('camCtrlSpeakerBtn')?.addEventListener('click', function() {
      const pressed = this.getAttribute('aria-pressed') === 'true';
      this.setAttribute('aria-pressed', String(!pressed));
    });

    // Sensors
    document.getElementById('ctrlDoorBtn')?.addEventListener('click', () => toggleSensor('frontDoor'));
    document.getElementById('ctrlWindowBtn')?.addEventListener('click', () => toggleSensor('bedroomWindow'));
    document.getElementById('ctrlSecurityHealthBtn')?.addEventListener('click', toggleSecurityHealth);
    document.getElementById('ctrlMotionBtn')?.addEventListener('click', triggerMotion);
    document.getElementById('ctrlAckBtn')?.addEventListener('click', acknowledgeMotion);
    document.getElementById('alertAckBtn')?.addEventListener('click', () => {
      const primary = getSecurityStatus().primaryEvent;
      if (primary) acknowledgeSecurityEvent(primary.key);
    });
    document.getElementById('ctrlPresetInitial')?.addEventListener('click', () => applySimulationPreset('initial'));
    document.getElementById('ctrlPresetFirstLogin')?.addEventListener('click', () => applySimulationPreset('firstLogin'));
    document.getElementById('ctrlPresetOnboarding')?.addEventListener('click', () => applySimulationPreset('onboarding'));
    document.getElementById('ctrlPresetFull')?.addEventListener('click', () => applySimulationPreset('full'));

    // Camera Switcher / Name
    document.getElementById('ctrlCamSelect')?.addEventListener('change', (e) => {
      state.cameras.activeId = e.target.value;
      const target = state.cameras.list.find(c => c.id === e.target.value);
      document.getElementById('ctrlCamNameInput').value = target.name;
      renderCamera();
      renderControllerState();
    });

    document.getElementById('ctrlCamNameInput')?.addEventListener('input', (e) => {
      const activeCam = state.cameras.list.find(c => c.id === state.cameras.activeId);
      if (activeCam) {
        activeCam.name = e.target.value || 'กล้องวงจรปิด';
        renderCamera();
        renderControllerState();
      }
    });
    document.getElementById('ctrlCamStatusBtn')?.addEventListener('click', () => {
      if (state.cameras.activeId) cycleCameraConnectionStatus(state.cameras.activeId);
    });

    // Camera Customer Segment Switcher (Controller 05)
    document.querySelectorAll('#ctrlCamGroupFavorited').forEach(btn => {
      btn.addEventListener('click', () => setFavoriteCameras(['cam1', 'cam2', 'cam4']));
    });
    document.querySelectorAll('#ctrlCamGroupZeroFav').forEach(btn => {
      btn.addEventListener('click', () => setFavoriteCameras([]));
    });
    document.querySelectorAll('#ctrlCamGroupSingleFav').forEach(btn => {
      btn.addEventListener('click', () => setFavoriteCameras(['cam1']));
    });

    // Digital Service Camera Upsell Style Switcher (Controller 05.1)
    ['bar', 'pill', 'strip', 'none'].forEach(style => {
      document.querySelectorAll(`[data-cam-upsell="${style}"]`).forEach(btn => {
        btn.addEventListener('click', () => setCameraUpsellStyle(style));
      });
    });

    // Lights
    document.getElementById('ctrlHallwayBtn')?.addEventListener('click', () => toggleLight('hallway'));
    document.getElementById('ctrlHallwayRange')?.addEventListener('input', (e) => setBrightness('hallway', e.target.value));
    document.getElementById('ctrlLivingLightBtn')?.addEventListener('click', () => toggleLight('livingRoom'));
    document.getElementById('ctrlLivingRange')?.addEventListener('input', (e) => setBrightness('livingRoom', e.target.value));

    // IR Remote
    document.getElementById('ctrlAcPowerBtn')?.addEventListener('click', () => toggleRemote('livingAc'));
    document.getElementById('ctrlTempPlusBtn')?.addEventListener('click', () => adjustTemp(1));
    document.getElementById('ctrlTempMinusBtn')?.addEventListener('click', () => adjustTemp(-1));

    // Conditions
    document.getElementById('ctrlPmInput')?.addEventListener('input', (e) => {
      state.conditions.pm25 = parseInt(e.target.value, 10) || 0;
      renderHomeWidgets();
      renderControllerState();
    });
    document.getElementById('ctrlTempInput')?.addEventListener('input', (e) => {
      state.conditions.temp = parseInt(e.target.value, 10) || 0;
      renderHomeWidgets();
      renderControllerState();
    });
    document.getElementById('ctrlHumInput')?.addEventListener('input', (e) => {
      state.conditions.humidity = parseInt(e.target.value, 10) || 0;
      renderHomeWidgets();
      renderControllerState();
    });

    // Energy simulation
    document.getElementById('ctrlEnergyRange')?.addEventListener('input', (e) => {
      setEnergyMultiplier(e.target.value / 100);
    });

    // Scenarios (Controller) — mobile rail is rendered dynamically by renderScenariosRail()
    ['leave', 'arrive', 'night', 'movie'].forEach(sc => {
      document.getElementById(`ctrlSc-${sc}`)?.addEventListener('click', () => setScenario(sc));
    });

    // Scene manage/builder modals
    document.getElementById('manageScenesBtn')?.addEventListener('click', openSceneManage);
    document.getElementById('sceneManageModal')?.addEventListener('click', (event) => {
      if (event.target === event.currentTarget) closeSceneManage();
    });
    document.addEventListener('keydown', trapSceneManageFocus);
    document.getElementById('sceneBuilderModal')?.addEventListener('click', (event) => {
      if (event.target === event.currentTarget) closeSceneBuilder();
    });
    document.addEventListener('keydown', trapSceneBuilderFocus);

    // Bottom Navigation Tabs
    document.querySelectorAll('.tab-nav-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-tab');
        switchTab(tab);
      });
    });

    // Initialize Option 2 Floating Glass Popovers for Devices Tab
    function initDevicesGlassPopovers() {
      const roomWrap = document.getElementById('roomDropdownWrap');
      const catWrap = document.getElementById('catDropdownWrap');
      const roomBtn = document.getElementById('roomDropdownBtn');
      const catBtn = document.getElementById('catDropdownBtn');
      const roomPopover = document.getElementById('roomPopover');
      const catPopover = document.getElementById('catPopover');

      if (!roomWrap || !catWrap) return;

      const roomOptions = [
        { value: 'all', label: 'ทุกห้อง', icon: 'ph-house' },
        { value: 'ทางเข้าหน้าบ้าน', label: 'ทางเข้าหน้าบ้าน', icon: 'ph-door' },
        { value: 'ห้องรับแขก', label: 'ห้องรับแขก', icon: 'ph-armchair' },
        { value: 'ห้องนอน', label: 'ห้องนอน', icon: 'ph-bed' }
      ];

      const catOptions = [
        { value: 'all', label: 'ทุกประเภท', icon: 'ph-squares-four' },
        { value: 'cameras', label: 'กล้องวงจรปิด', icon: 'ph-video-camera' },
        { value: 'sensors', label: 'เซนเซอร์', icon: 'ph-shield-check' },
        { value: 'lights', label: 'หลอดไฟ', icon: 'ph-lightbulb' },
        { value: 'remotes', label: 'รีโมท', icon: 'ph-device-mobile' }
      ];

      function renderPopovers() {
        const allDevices = [
          ...state.cameras.list.map(c => ({ ...c, category: 'cameras' })),
          ...Object.values(state.lights).map(l => ({ ...l, category: 'lights' })),
          ...Object.values(state.sensors).map(s => ({ ...s, category: 'sensors' })),
          ...Object.values(state.remotes).map(r => ({ ...r, category: 'remotes' }))
        ];

        // Render Room Popover
        if (roomPopover) {
          roomPopover.innerHTML = roomOptions.map(opt => {
            const count = opt.value === 'all' 
              ? allDevices.length 
              : allDevices.filter(d => d.room === opt.value).length;
            const isSelected = state.deviceFilters.room === opt.value;
            return `
              <button type="button" class="popover-item ${isSelected ? 'is-selected' : ''}" data-value="${opt.value}" role="option" aria-selected="${isSelected}">
                <div class="popover-item-left">
                  <span class="popover-item-icon"><i class="ph-bold ${opt.icon}"></i></span>
                  <span class="popover-item-label">${opt.label}</span>
                </div>
                <div class="popover-item-right">
                  <span class="popover-item-count">${count}</span>
                  <i class="ph-bold ph-check popover-item-check"></i>
                </div>
              </button>
            `;
          }).join('');

          roomPopover.querySelectorAll('.popover-item').forEach(item => {
            item.addEventListener('click', (e) => {
              e.stopPropagation();
              const val = item.getAttribute('data-value');
              state.deviceFilters.room = val;
              closePopovers();
              const grid = document.getElementById('fullDevicesList');
              if (grid) {
                grid.classList.add('is-filtering');
                setTimeout(() => grid.classList.remove('is-filtering'), 200);
              }
              renderDeviceCards();
            });
          });
        }

        // Render Category Popover
        if (catPopover) {
          catPopover.innerHTML = catOptions.map(opt => {
            const count = opt.value === 'all'
              ? allDevices.length
              : allDevices.filter(d => d.category === opt.value).length;
            const isSelected = state.deviceFilters.category === opt.value;
            return `
              <button type="button" class="popover-item ${isSelected ? 'is-selected' : ''}" data-value="${opt.value}" role="option" aria-selected="${isSelected}">
                <div class="popover-item-left">
                  <span class="popover-item-icon"><i class="ph-bold ${opt.icon}"></i></span>
                  <span class="popover-item-label">${opt.label}</span>
                </div>
                <div class="popover-item-right">
                  <span class="popover-item-count">${count}</span>
                  <i class="ph-bold ph-check popover-item-check"></i>
                </div>
              </button>
            `;
          }).join('');

          catPopover.querySelectorAll('.popover-item').forEach(item => {
            item.addEventListener('click', (e) => {
              e.stopPropagation();
              const val = item.getAttribute('data-value');
              state.deviceFilters.category = val;
              closePopovers();
              const grid = document.getElementById('fullDevicesList');
              if (grid) {
                grid.classList.add('is-filtering');
                setTimeout(() => grid.classList.remove('is-filtering'), 200);
              }
              renderDeviceCards();
            });
          });
        }

        // Update trigger labels & icons
        const curRoom = roomOptions.find(o => o.value === state.deviceFilters.room) || roomOptions[0];
        const curCat = catOptions.find(o => o.value === state.deviceFilters.category) || catOptions[0];

        const roomLabel = document.getElementById('roomDropdownLabel');
        if (roomLabel) roomLabel.textContent = curRoom.label;
        if (roomBtn) {
          roomBtn.classList.toggle('is-active-filter', state.deviceFilters.room !== 'all');
          const iconEl = roomBtn.querySelector('.dropdown-trigger-icon i');
          if (iconEl) iconEl.className = `ph-bold ${curRoom.icon}`;
        }

        const catLabel = document.getElementById('catDropdownLabel');
        if (catLabel) catLabel.textContent = curCat.label;
        if (catBtn) {
          catBtn.classList.toggle('is-active-filter', state.deviceFilters.category !== 'all');
          const iconEl = catBtn.querySelector('.dropdown-trigger-icon i');
          if (iconEl) iconEl.className = `ph-bold ${curCat.icon}`;
        }
      }

      function closePopovers() {
        roomWrap?.classList.remove('is-open');
        catWrap?.classList.remove('is-open');
        roomBtn?.setAttribute('aria-expanded', 'false');
        catBtn?.setAttribute('aria-expanded', 'false');
      }

      roomBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = roomWrap.classList.contains('is-open');
        closePopovers();
        if (!isOpen) {
          renderPopovers();
          roomWrap.classList.add('is-open');
          roomBtn.setAttribute('aria-expanded', 'true');
        }
      });

      catBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = catWrap.classList.contains('is-open');
        closePopovers();
        if (!isOpen) {
          renderPopovers();
          catWrap.classList.add('is-open');
          catBtn.setAttribute('aria-expanded', 'true');
        }
      });

      document.addEventListener('click', (e) => {
        if (!e.target.closest('.devices-dropdown-wrap')) {
          closePopovers();
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          closePopovers();
        }
      });

      // Expose to state/renderDeviceCards
      window._syncDevicesPopovers = renderPopovers;
      renderPopovers();
    }

    initDevicesGlassPopovers();

    document.querySelectorAll('.devices-view-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.devices-view-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.deviceViewMode = btn.getAttribute('data-device-view');
        renderDeviceCards();
      });
    });

    // Digital Services & TrueX Solutions in Add-ons
    document.querySelectorAll('.addon-grouped-row').forEach((row) => {
      const open = () => {
        if (row.getAttribute('aria-disabled') === 'true') return;
        const serviceId = row.dataset.serviceId;
        if (serviceId) openServiceDetail(serviceId);
      };
      row.addEventListener('click', open);
      row.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          open();
        }
      });
    });

    document.querySelectorAll('.addon-solution-card').forEach((card) => {
      const open = () => {
        if (!state.isLoggedIn) {
          openAuthGuard('คุณยังไม่ได้เข้าสู่ระบบ กรุณาเข้าสู่ระบบด้วย TrueID เพื่อสมัครแพ็กเกจและจัดการบริการเสริม');
        } else {
          window.open('https://identity.trueid.net/', '_blank', 'noopener');
        }
      };
      card.addEventListener('click', open);
      card.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          open();
        }
      });
    });
    document.addEventListener('keydown', trapServiceDetailFocus);
    document.addEventListener('keydown', trapScenarioSettingsFocus);
    document.addEventListener('keydown', trapDeviceContextFocus);
    document.addEventListener('keydown', trapCameraServiceFocus);

    // AI Assistant: send mock response
    const aiResponses = {
      'ปิดไฟทั้งหมด': 'ปิดไฟทุกดวงในบ้านเรียบร้อยแล้ว 🔌',
      'เปิดแอร์': 'เปิดแอร์ห้องรับแขกที่ 24°C เรียบร้อย ❄️',
      'ปิดแอร์': 'ปิดแอร์ห้องรับแขกเรียบร้อยแล้ว',
      'เปิดไฟทางเดิน': 'เปิดไฟทางเดินโถงเรียบร้อย ✨'
    };
    function getHomeStatusReply() {
      return `ขณะนี้:\n• ไฟทางเดิน: ${state.lights.hallway.on ? 'เปิด' : 'ปิด'}\n• แอร์: ${state.remotes.livingAc.power ? state.remotes.livingAc.temp + '°C' : 'ปิด'}\n• PM2.5: ${state.conditions.pm25 ?? 'ไม่มีข้อมูล'}`;
    }
    function sendAiMessage() {
      const input = document.getElementById('aiPromptInput');
      if (!input || !input.value.trim()) return;
      const msg = input.value.trim();
      input.value = '';

      if (!state.aiChatHistory) state.aiChatHistory = [];
      const timeStr = new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' });
      state.aiChatHistory.push({ role: 'user', text: msg, time: timeStr });

      let reply = aiResponses[msg];
      if (msg === 'สถานะบ้าน') {
        reply = getHomeStatusReply();
      } else {
        const lower = msg.toLowerCase();
        let command = null;
        if (lower.includes('ปิดไฟ')) command = 'lights-off';
        else if (lower.includes('เปิดไฟ')) command = 'lights-on';
        else if (lower.includes('เปิดแอร์')) command = 'ac-on';
        else if (lower.includes('ปิดแอร์')) command = 'ac-off';

        if (command) {
          if (command === 'lights-off') {
            state.lights.hallway.on = false;
            state.lights.livingRoom.on = false;
            reply = 'ปิดไฟทุกดวงเรียบร้อยแล้ว 🔌';
          } else if (command === 'lights-on') {
            state.lights.hallway.on = true;
            reply = 'เปิดไฟทางเดินเรียบร้อย ✨';
          } else if (command === 'ac-on') {
            state.remotes.livingAc.power = true;
            reply = 'เปิดแอร์เรียบร้อย ❄️';
          } else {
            state.remotes.livingAc.power = false;
            reply = 'ปิดแอร์เรียบร้อย';
          }
          renderSecurity();
          renderDeviceCards();
          renderControllerState();
        } else if (!reply) {
          reply = `ยังไม่รองรับคำสั่ง "${msg}"`;
        }
      }

      state.aiChatHistory.push({ role: 'ai', text: reply, time: timeStr });
      renderAiChatHistory();
    }
    document.getElementById('aiSendBtn')?.addEventListener('click', sendAiMessage);
    document.getElementById('aiPromptInput')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendAiMessage(); });
    document.querySelectorAll('.ai-preset-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const input = document.getElementById('aiPromptInput');
        if (input) input.value = chip.dataset.aiPreset;
        sendAiMessage();
      });
    });
    renderAiChatHistory();

    // Home Selector items
    document.querySelectorAll('.home-selector-item').forEach(item => {
      item.addEventListener('click', () => {
        const name = item.querySelector('.home-selector-name')?.textContent;
        if (name) selectHome(name);
      });
    });

    // Scenario customize sheet
    document.querySelectorAll('.section-link').forEach(btn => {
      if (btn.textContent.trim() === 'ปรับแต่ง') {
        btn.addEventListener('click', openScenarioSettings);
      }
    });
    document.getElementById('scenarioSettingsModal')?.addEventListener('click', (event) => {
      if (event.target === event.currentTarget) closeScenarioSettings();
    });
    document.getElementById('deviceContextSheet')?.addEventListener('click', (event) => {
      if (event.target === event.currentTarget) closeDeviceContext();
    });

    // Digital Services Slim Banner Slider
    function initServiceBannerSlider() {
      const slider = document.getElementById('serviceBannerSlider');
      const track = document.getElementById('serviceBannerTrack');
      if (!slider || !track) return;
      const dots = slider.querySelectorAll('.service-banner-dot');
      const items = track.querySelectorAll('.service-banner-item');
      if (!items.length) return;

      let currentIndex = 0;
      let autoTimer = null;
      let isPaused = false;
      let isDragging = false;
      let startX = 0;
      let scrollStart = 0;
      let dragMoved = false;

      function updateDots(idx) {
        dots.forEach((dot, i) => {
          const isActive = i === idx;
          dot.classList.toggle('active', isActive);
          dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });
      }

      function goToSlide(idx) {
        if (idx < 0) idx = items.length - 1;
        if (idx >= items.length) idx = 0;
        currentIndex = idx;
        const target = items[idx];
        if (target) {
          track.scrollTo({
            left: target.offsetLeft,
            behavior: 'smooth'
          });
        }
        updateDots(currentIndex);
      }

      // Track scroll event to update dots
      let scrollDebounce = null;
      track.addEventListener('scroll', () => {
        clearTimeout(scrollDebounce);
        scrollDebounce = setTimeout(() => {
          const scrollLeft = track.scrollLeft;
          const width = track.clientWidth || 1;
          const newIdx = Math.round(scrollLeft / width);
          if (newIdx >= 0 && newIdx < items.length && newIdx !== currentIndex) {
            currentIndex = newIdx;
            updateDots(currentIndex);
          }
        }, 50);
      }, { passive: true });

      // Click dots
      dots.forEach((dot, i) => {
        dot.addEventListener('click', (e) => {
          e.stopPropagation();
          goToSlide(i);
          restartTimer();
        });
      });

      // Pointer drag support (Desktop drag & touch)
      track.addEventListener('pointerdown', (e) => {
        isDragging = true;
        dragMoved = false;
        startX = e.pageX;
        scrollStart = track.scrollLeft;
        track.style.scrollBehavior = 'auto';
        track.style.scrollSnapType = 'none';
        isPaused = true;
      });

      window.addEventListener('pointermove', (e) => {
        if (!isDragging) return;
        const delta = e.pageX - startX;
        if (Math.abs(delta) > 5) dragMoved = true;
        track.scrollLeft = scrollStart - delta;
      });

      function endDrag(e) {
        if (!isDragging) return;
        isDragging = false;
        track.style.scrollBehavior = 'smooth';
        track.style.scrollSnapType = 'x mandatory';
        const width = track.clientWidth || 1;
        const newIdx = Math.round(track.scrollLeft / width);
        goToSlide(Math.max(0, Math.min(items.length - 1, newIdx)));
        setTimeout(() => { isPaused = false; }, 2000);
      }

      window.addEventListener('pointerup', endDrag);
      window.addEventListener('pointercancel', endDrag);

      // Banner item click (prevent click if was dragging)
      items.forEach(item => {
        item.addEventListener('click', (e) => {
          if (dragMoved) {
            e.preventDefault();
            e.stopPropagation();
            return;
          }
          const sid = item.dataset.serviceId;
          if (sid) openServiceDetail(sid);
        });
      });

      // Auto rotation
      function startTimer() {
        stopTimer();
        autoTimer = setInterval(() => {
          if (!isPaused && document.visibilityState === 'visible') {
            goToSlide((currentIndex + 1) % items.length);
          }
        }, 10000);
      }

      function stopTimer() {
        if (autoTimer) {
          clearInterval(autoTimer);
          autoTimer = null;
        }
      }

      function restartTimer() {
        stopTimer();
        startTimer();
      }

      slider.addEventListener('mouseenter', () => { isPaused = true; });
      slider.addEventListener('mouseleave', () => { isPaused = false; });

      startTimer();
    }

    // Product gallery cards in Home → open product list
    document.querySelectorAll('#pane-home .product-card').forEach(card => {
      card.addEventListener('click', () => openProductList());
    });

    // Service gallery card in Home → open service detail
    document.querySelectorAll('#pane-home .service-card').forEach(card => {
      card.addEventListener('click', () => openServiceDetail('ai-security'));
    });

    // Digital Services slim banner slider in Home
    initServiceBannerSlider();

    // Toast toasts for security acknowledge
    const origAck = acknowledgeSecurityEvent;
    acknowledgeSecurityEvent = function(eventKey) { origAck(eventKey); showToast('รับทราบเหตุการณ์แล้ว', 'success'); };
    const origAckAll = acknowledgeAllSecurityEvents;
    acknowledgeAllSecurityEvents = function() { origAckAll(); showToast('รับทราบทั้งหมดแล้ว', 'success'); };

    // Add toasts to toggle actions
    const origToggleLight = toggleLight;
    toggleLight = function(key) { origToggleLight(key); showToast(state.lights[key].on ? 'เปิดไฟแล้ว' : 'ปิดไฟแล้ว', 'info'); };
    const origToggleRemote = toggleRemote;
    toggleRemote = function(key) { origToggleRemote(key); showToast(state.remotes[key].power ? `เปิด${state.remotes[key].name}` : `ปิด${state.remotes[key].name}`, 'info'); };
  }

  // --- 8. GLOBAL EXPORT & INITIALIZATION ---
  window.appAPI = {
    toggleLight,
    setBrightness,
    setColorTemp,
    toggleRemote,
    adjustTemp,
    setAcMode,
    acknowledgeMotion,
    openLightDetail,
    openAcDetail,
    openSensorDetail,
    openCamDetail,
    openSecurityDetail,
    acknowledgeSecurityEvent,
    acknowledgeAllSecurityEvents,
    closeDetailModal,
    openCameraWall,
    closeCameraWall,
    openCameraControl,
    closeCameraControl,
    setFavoriteCameras,
    toggleCamMic,
    cycleCameraConnectionStatus,
    openServiceDetail,
    closeServiceDetail,
    openProductList,
    closeProductList,
    openEnergyDetail,
    closeEnergyDetail,
    setEnergyHorizon,
    openRoomReassignSheet,
    closeRoomReassign,
    reassignDeviceRoom,
    bulkToggleRoomLights,
    bulkTurnOffRoom,
    openSettingsScreen,
    closeSettingsScreen,
    openConsentScreen,
    closeConsentScreen,
    openHelpCenter,
    closeHelpCenter,
    openSubscription: openSubscriptionPage,
    closeSubscription: closeSubscriptionPage,
    openServiceHome,
    closeServiceHome,
    openServiceCamera,
    openGlobalMenu,
    closeGlobalMenu,
    openHomeSelector,
    closeHomeSelector,
    selectHome,
    openScenarioSettings,
    closeScenarioSettings,
    openSceneBuilder,
    closeSceneBuilder,
    openSceneManage,
    closeSceneManage,
    renderScenariosRail,
    renderScenesTab,
    setScenario,
    deactivateScenario,
    toggleAutomation,
    openNotifications,
    closeNotifications,
    openAlertHubModal,
    closeAlertHubModal,
    openQuickClipModal,
    closeQuickClipModal,
    openClipTheaterModal,
    closeClipTheaterModal,
    handleAlertClick,
    dismissAlertItem,
    renderAlertHubContent,
    nextAlert,
    prevAlert,
    collapseAlert,
    expandAlert,
    toggleAlertCollapse,
    setAlertStyle,
    setAlertSimulationMode,
    handleAddDeviceRequest,
    openAddDevice,
    closeAddDevice,
    selectPairingMethod,
    openFullscreenOnboarding,
    closeFullscreenOnboarding,
    showFsoSlide,
    openWidgetSettings,
    closeWidgetSettings,
    toggleHomeWidget,
    toggleDeviceMenu,
    openDeviceContext,
    closeDeviceContext,
    applySimulationPreset,
    handleMiniAppClick,
    openMiniApp,
    closeMiniApp,
    setMiniAppCustomerProfile,
    toggleMiniAppSubscription,
    setFavoriteLayoutMode,
    setFavoritePreset,
    randomizeFavoriteDevices,
    renderBentoCardForDevice,
    setCameraWaterfallTier,
    advanceCameraWaterfall,
    handleCameraWaterfallClick,
    openCameraServiceSheet,
    closeCameraServiceSheet,
    purchaseCameraService,
    showToast,
    renderMiniAppsZone,
    renderDeviceCards,
    toggleFavoriteReorder,
    resetFavoriteOrder,
    nudgeFavoriteItem,
    state,
    getState: () => state
  };

  // =========================================================================
  // TRUEX V3 DIRECTION 1 ENGINE
  // =========================================================================
  window.v3State = {
    scenario: 'calm', // 'calm' | 'alert' | 'window' | 'offline' | 'ai'
    zoom: 1.1,
    armed: null,
    sirenPending: false
  };

  window.v3API = {
    setZoom: function(z) {
      window.v3State.zoom = z;
      const chassis = document.getElementById('mobileAppChassis');
      if (chassis) {
        chassis.style.setProperty('--mobile-zoom', z);
      }
      document.querySelectorAll('.btn-ctrl-zoom').forEach(b => b.classList.remove('active'));
      if (z === 1) document.getElementById('btnZoom100')?.classList.add('active');
      if (z === 1.1) document.getElementById('btnZoom110')?.classList.add('active');
      if (z === 1.2) document.getElementById('btnZoom120')?.classList.add('active');
    },

    setScenario: function(sc) {
      window.v3State.scenario = sc;
      ['v3BtnCalm', 'v3BtnAlert', 'v3BtnWindow', 'v3BtnOffline', 'v3BtnAi'].forEach(id => {
        document.getElementById(id)?.classList.remove('active');
      });
      if (sc === 'calm') document.getElementById('v3BtnCalm')?.classList.add('active');
      if (sc === 'alert') document.getElementById('v3BtnAlert')?.classList.add('active');
      if (sc === 'window') document.getElementById('v3BtnWindow')?.classList.add('active');
      if (sc === 'offline') document.getElementById('v3BtnOffline')?.classList.add('active');
      if (sc === 'ai') document.getElementById('v3BtnAi')?.classList.add('active');

      if (sc === 'calm') {
        window.v3State.armed = null;
        window.v3State.sirenPending = false;
        state.motion.alertActive = false;
        state.sensors.bedroomWindow.open = false;
        state.securityHealthIssue = false;
        state.cameras.list.forEach(c => c.connectionStatus = 'online');
        state.dismissedAlertIds = [];
      } else if (sc === 'alert') {
        window.v3State.sirenPending = false;
        state.motion.alertActive = true;
        state.motion.acknowledged = false;
        state.motion.location = 'กล้องหน้าบ้าน Cube QHD';
        state.cameras.activeId = 'cam1';
      } else if (sc === 'window') {
        state.motion.alertActive = false;
        state.sensors.bedroomWindow.open = true;
      } else if (sc === 'offline') {
        state.motion.alertActive = false;
        const cam = state.cameras.list.find(c => c.id === 'cam3');
        if (cam) cam.connectionStatus = 'offline';
        state.securityHealthIssue = true;
      } else if (sc === 'ai') {
        state.motion.alertActive = false;
      }

      renderAll();
    },

    acceptAiSuggestion: function() {
      state.lights.hallway.on = true;
      state.remotes.livingAc.power = true;
      state.remotes.livingAc.temp = 24;
      window.v3API.setScenario('calm');
      showToast('เปิดแอร์ 24°C และไฟทางเดินเรียบร้อย');
    },

    dismissAiSuggestion: function() {
      window.v3API.setScenario('calm');
      showToast('ยกเลิกคำแนะนำแล้ว');
    },

    filterByRoom: function(roomName) {
      const roomMap = { 'ห้องนอนใหญ่': 'ห้องนอน' };
      state.deviceFilters.room = roomMap[roomName] || roomName;
      document.querySelector('[data-tab=devices]')?.click();
      renderDeviceCards();
      if (typeof window._syncDevicesPopovers === 'function') window._syncDevicesPopovers();
    },

    // ponytail: scene "security" flag arms the Now card only. Does not set securityHealthIssue (that flag means device fault).
    runScene: function(id) {
      const actions = state.scenarioActions[id];
      if (!actions) return;
      state.lights.hallway.on = !!actions.hallway;
      state.lights.livingRoom.on = !!actions.livingRoom;
      state.lights.livingRoom.brightness = actions.brightness;
      state.remotes.livingAc.power = !!actions.ac;
      state.activeScenario = id;
      window.v3State.armed = actions.security ? id : null;
      document.querySelectorAll('#v3ScenesSection .scenario-chip').forEach(b => {
        b.classList.toggle('active', b.dataset.scene === id);
      });
      const names = { arrive: 'ถึงบ้านแล้ว', leave: 'ออกจากบ้าน', night: 'เข้านอน', movie: 'ดูหนัง' };
      showToast(`เปิดโหมด ${names[id] || id} แล้ว`);
      renderAll();
    },

    confirmSiren: function() {
      if (window.v3State.sirenPending) {
        window.v3State.sirenPending = false;
        showToast('ส่งสัญญาณไซเรนเตือนภัย 90dB ที่กล้องหน้าบ้าน');
      } else {
        window.v3State.sirenPending = true;
        showToast('กดไซเรนอีกครั้งภายใน 3 วินาทีเพื่อยืนยัน');
        setTimeout(() => {
          if (!window.v3State.sirenPending) return;
          window.v3State.sirenPending = false;
          renderV3Direction1();
        }, 3000);
      }
      renderV3Direction1();
    }
  };

  function renderV3Direction1() {
    // 1. Contextual Now Card
    const nowZone = document.getElementById('v3NowCardZone');
    const sc = window.v3State.scenario;

    if (nowZone) {
      if (sc === 'calm') {
        const armed = window.v3State.armed;
        const armedTitle = armed === 'leave' ? 'ตั้งโหมดไม่อยู่บ้านแล้ว' : armed === 'night' ? 'ตั้งโหมดเข้านอนแล้ว' : 'บ้านปลอดภัย ไม่มีเหตุผิดปกติ';
        const armedSub = armed ? 'ไฟปิด • ระบบเฝ้าระวังเปิด' : `อุปกรณ์พร้อม • ประตูล็อกสนิท • ${state.conditions.temp || 24}°C`;
        const armAction = armed ? "window.v3API.runScene('arrive')" : "window.v3API.runScene('leave')";
        const armLabel = armed ? 'ปลดโหมด' : 'ตั้งไม่อยู่บ้าน';
        nowZone.innerHTML = `
          <div class="v3-now-card compact">
            <div class="v3-calm-status-row">
              <div class="v3-calm-status-left">
                <div class="v3-calm-icon-wrap">
                  <i class="ph-fill ph-shield-check"></i>
                </div>
                <div>
                  <div class="v3-calm-title">${armedTitle}</div>
                  <div class="v3-calm-sub">${armedSub}</div>
                </div>
              </div>
              <button type="button" class="v3-btn-calm-arm" onclick="${armAction}">
                <i class="ph-bold ph-shield-chevron"></i> <span>${armLabel}</span>
              </button>
            </div>
          </div>
        `;
      } else {
        let badgeHtml = '';
        let titleHtml = '';
        let detailHtml = '';
        let actionsHtml = '';
        let cardClass = 'v3-now-card';

        if (sc === 'alert') {
          cardClass += ' state-alert';
          badgeHtml = `<div class="v3-floating-badge alert"><span class="pulse-dot" style="width:7px; height:7px; border-radius:50%; background:#fff;"></span> <span>🚨 ตรวจพบบุคคลแปลกหน้า</span></div>`;
          titleHtml = `มีความเคลื่อนไหวผิดปกติที่หน้าบ้าน`;
          detailHtml = `กล้อง Cube QHD ตรวจพบบุคคล ยืนอยู่บริเวณหน้าบ้านนานเกิน 3 นาที`;
          actionsHtml = `
            <div class="v3-alert-video-embed" onclick="window.appAPI.openCameraControl('cam1')">
              <img src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80" alt="หลักฐานกล้องหน้าบ้าน">
              <div class="v3-alert-video-overlay">
                <span class="v3-alert-live-tag">
                  <span class="pulse-dot" style="width:6px; height:6px; border-radius:50%; background:#fff;"></span> ถ่ายทอดสด
                </span>
                <span class="v3-alert-res-tag">2K QHD • 25FPS</span>
              </div>
              <div class="v3-alert-cam-caption">
                <i class="ph-bold ph-video-camera"></i>
                <span>แตะเพื่อเปิดดูภาพสดขนาดเต็มและพูดคุย</span>
              </div>
            </div>
            <div class="v3-alert-actions-grid">
              <button type="button" class="v3-btn-alert-primary" onclick="window.appAPI.openCameraControl('cam1')">
                <i class="ph-bold ph-video"></i> <span>ดูสดและพูดคุย</span>
              </button>
              <button type="button" class="v3-btn-alert-siren" onclick="window.v3API.confirmSiren()">
                <i class="ph-bold ph-siren"></i> <span>${window.v3State.sirenPending ? 'ยืนยันไซเรน' : 'ไซเรนเตือน'}</span>
              </button>
              <button type="button" class="v3-btn-alert-dismiss" onclick="window.v3API.setScenario('calm')">
                <span>รับทราบแล้ว</span>
              </button>
            </div>
          `;
        } else if (sc === 'window') {
          cardClass += ' state-warn';
          badgeHtml = `<div class="v3-floating-badge warn"><span>หน้าต่างเปิดค้าง</span></div>`;
          titleHtml = `หน้าต่างห้องนอนใหญ่เปิดอยู่`;
          detailHtml = `เซนเซอร์ตรวจพบการเปิดหน้าต่างทิ้งไว้ ขณะที่ระบบตั้งค่าเฝ้าระวังความปลอดภัย`;
          actionsHtml = `
            <div class="v3-now-actions">
              <button type="button" class="v3-btn-now-primary" style="background:#d97706; box-shadow:0 4px 14px rgba(217,119,6,0.3);" onclick="window.v3API.filterByRoom('ห้องนอน')">
                <i class="ph-bold ph-magnifying-glass"></i> <span>ตรวจสอบห้องนอนใหญ่</span>
              </button>
              <button type="button" class="v3-btn-now-secondary" onclick="window.v3API.setScenario('calm')">
                <span>ข้ามเตือน</span>
              </button>
            </div>
          `;
        } else if (sc === 'offline') {
          cardClass += ' state-warn';
          badgeHtml = `<div class="v3-floating-badge warn" style="background:#64748b;"><span>สัญญาณขาดหาย</span></div>`;
          titleHtml = `กล้องโรงจอดรถ ขาดการเชื่อมต่อ`;
          detailHtml = `ไม่สามารถดึงภาพสดได้เมื่อ 5 นาทีที่แล้ว กรุณาตรวจสอบเราเตอร์ Wi-Fi หรือไฟเลี้ยงกล้อง`;
          actionsHtml = `
            <div class="v3-now-actions">
              <button type="button" class="v3-btn-now-primary" style="background:#475569;" onclick="window.v3API.setScenario('calm')">
                <i class="ph-bold ph-arrows-clockwise"></i> <span>ทดสอบเชื่อมต่อใหม่</span>
              </button>
            </div>
          `;
        } else if (sc === 'ai') {
          cardClass += ' state-ai';
          badgeHtml = `<div class="v3-floating-badge ai" style="background:#4f46e5; color:#fff;"><span>✨ AI แนะนำบริบท</span></div>`;
          titleHtml = `คุณกำลังจะถึงบ้านในอีก 5 นาที?`;
          detailHtml = `ตรวจพบว่ากำลังเดินทางกลับบ้าน แนะนำให้เปิดแอร์ห้องรับแขก (24°C) และเปิดไฟทางเดินไว้ล่วงหน้า`;
          actionsHtml = `
            <div class="v3-ai-card-content">
              <div class="v3-ai-reason-pill">
                <i class="ph-bold ph-sparkle"></i>
                <div><strong>เหตุผลที่แนะนำ:</strong> ตรวจพบ GPS กำลังมุ่งหน้ากลับบ้าน และตรงกับเวลาเปิดแอร์ประจำ (18:00 น.)</div>
              </div>
              <div class="v3-ai-buttons-row">
                <button type="button" class="v3-btn-ai-primary" onclick="window.v3API.acceptAiSuggestion()">
                  <i class="ph-bold ph-check"></i> <span>เปิดแอร์และไฟทันที</span>
                </button>
                <button type="button" class="v3-btn-ai-secondary" onclick="window.v3API.dismissAiSuggestion()">
                  <span>ไม่ต้องการ</span>
                </button>
              </div>
            </div>
          `;
        }

        let headerLabel = `<i class="ph-bold ph-shield-check" style="color:#059669;"></i> <strong style="color:var(--app-text-primary); font-weight:700;">สถานะบ้านปัจจุบัน</strong> <span style="opacity:0.5;">•</span> <span>อัปเดตเรียลไทม์</span>`;
        if (sc === 'alert') {
          headerLabel = `<i class="ph-bold ph-warning-circle" style="color:var(--truex-app-accent);"></i> <strong style="color:var(--truex-app-accent); font-weight:700;">แจ้งเตือนเหตุการณ์ด่วน</strong> <span style="opacity:0.5;">•</span> <span>เรียลไทม์</span>`;
        } else if (sc === 'window' || sc === 'offline') {
          headerLabel = `<i class="ph-bold ph-bell" style="color:#d97706;"></i> <strong style="color:#d97706; font-weight:700;">แจ้งเตือนระบบ</strong> <span style="opacity:0.5;">•</span> <span>เรียลไทม์</span>`;
        } else if (sc === 'ai') {
          headerLabel = `<i class="ph-bold ph-sparkle" style="color:#4f46e5;"></i> <strong style="color:#4f46e5; font-weight:700;">AI บริบทแนะนำ</strong> <span style="opacity:0.5;">•</span> <span>วิเคราะห์พฤติกรรม</span>`;
        }

        nowZone.innerHTML = `
          <div class="${cardClass}">
            ${badgeHtml}
            <div class="v3-now-header">
              <span class="v3-now-label">${headerLabel}</span>
            </div>
            <div class="v3-now-title">${titleHtml}</div>
            <div class="v3-now-detail">${detailHtml}</div>
            ${actionsHtml}
          </div>
        `;
      }
    }

    // 2. Camera: Hero Promoted vs Strip (Hero embedded into Now Card; Secondary Strip stays visible for situational awareness)
    const heroBox = document.getElementById('v3HeroPromotedCam');
    const stripBox = document.getElementById('v3CameraStripSection');
    const stripTitle = document.getElementById('v3CameraStripTitle');
    if (heroBox) heroBox.style.display = 'none';

    if (stripBox) {
      stripBox.style.display = 'block';
      if (stripTitle) {
        if (sc === 'alert') {
          stripTitle.innerHTML = `<i class="ph-bold ph-shield-check" style="color:#059669;"></i> <span>กล้องจุดอื่นในบ้าน (ตรวจรอบบริเวณ)</span>`;
        } else {
          stripTitle.innerHTML = `<i class="ph-bold ph-video-camera"></i> <span>กล้องวงจรปิด (ภาพสด)</span>`;
        }
      }

      const stripContainer = document.getElementById('v3CameraStrip');
      if (stripContainer) {
        stripContainer.innerHTML = state.cameras.list.filter(c => !(sc === 'alert' && c.id === 'cam1')).map(c => {
          const isOffline = (sc === 'offline' && c.id === 'cam3') || c.connectionStatus === 'offline';
          let statusPillHtml = '';

          if (isOffline) {
            statusPillHtml = `<div class="v3-cam-status-pill offline"><i class="ph-bold ph-wifi-slash"></i> ออฟไลน์</div>`;
          } else if (sc === 'alert') {
            if (c.id === 'cam1') {
              statusPillHtml = `<div class="v3-cam-status-pill incident"><span class="pulse-dot" style="width:6px; height:6px; border-radius:50%; background:#fff;"></span> จุดเกิดเหตุ</div>`;
            } else {
              statusPillHtml = `<div class="v3-cam-status-pill safe"><i class="ph-bold ph-check" style="font-size:10px;"></i> ปกติ</div>`;
            }
          } else {
            statusPillHtml = `<div class="v3-cam-status-pill"><span class="pulse-dot" style="width:6px; height:6px; border-radius:50%; background:#10b981;"></span> ถ่ายทอดสด</div>`;
          }

          return `
            <div class="v3-cam-card-mini" onclick="window.appAPI.openCameraControl('${c.id}')">
              <div class="v3-cam-thumb">
                <img src="${c.url}" alt="${c.name}">
                ${statusPillHtml}
                <span class="v3-cam-tag">${c.room}</span>
              </div>
              <div class="v3-cam-meta">
                <div>
                  <div class="v3-cam-name">${c.name}</div>
                  <div class="v3-cam-room">${c.room} • 2K QHD</div>
                </div>
                <i class="ph-bold ph-caret-right" style="color:var(--app-text-muted);"></i>
              </div>
            </div>
          `;
        }).join('');
      }
    }

    // 3. Spatial Rooms List
    const roomsList = document.getElementById('v3RoomsList');
    if (roomsList) {
      const roomEntries = [
        { name: 'ทางเข้าหน้าบ้าน', icon: 'ph-door', stats: `3 อุปกรณ์ • ${state.sensors.frontDoor.open ? 'ประตูเปิดอยู่' : 'ประตูปิดสนิท'}` },
        { name: 'ห้องรับแขก', icon: 'ph-armchair', stats: `5 อุปกรณ์ • แอร์ ${state.remotes.livingAc.power ? state.remotes.livingAc.temp + '°C' : 'ปิด'}` },
        { name: 'ห้องนอนใหญ่', icon: 'ph-bed', stats: `4 อุปกรณ์ • ${state.sensors.bedroomWindow.open ? 'หน้าต่างเปิด' : 'หน้าต่างปิด'} • PM2.5 ${state.conditions.pm25}` },
        { name: 'ห้องครัว', icon: 'ph-cooking-pot', stats: `2 อุปกรณ์ • ตรวจจับควันปลอดภัย` }
      ];
      roomsList.innerHTML = roomEntries.map(r => `
        <div class="v3-room-card" onclick="window.v3API.filterByRoom('${r.name}')">
          <div class="v3-room-info">
            <div class="v3-room-title"><i class="ph-bold ${r.icon}"></i> <span>${r.name}</span></div>
            <div class="v3-room-stats">${r.stats}</div>
          </div>
          <i class="ph-bold ph-caret-right" style="color:var(--app-text-muted);"></i>
        </div>
      `).join('');
    }
  }

  function updateCamOsdClock() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const timeStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    document.querySelectorAll('.cam-feed-time, .cam-osd-timestamp, #appCamTimestamp').forEach(el => {
      el.textContent = timeStr;
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initEventListeners();
    setupCamPlayButtons();
    setTheme('light');
    applySimulationPreset('full');
    switchTab(state.activeTab);
    renderMiniAppsZone();
    updateCamOsdClock();
    startUpsellRotationTimer();
    setInterval(() => { updateCamOsdClock(); updateCamCtrlClock(); }, 1000);
  });
})();
