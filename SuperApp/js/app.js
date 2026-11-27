/**
 * TrueX SuperApp — Living Prototype
 * Synthesized from Legacy, Current, Mockup V2, Master Findings & CrossAI Blueprint.
 * Strictly 6 TrueX product categories; single shared mock state; no backend.
 */

const $ = (s) => document.querySelector(s);
const app = $('#app');

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));

const ICONS = {
  home: 'M3 10 12 3l9 7v11H3z M9 21v-8h6v8',
  devices: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  bell: 'M5 17h14l-2-4V9a5 5 0 0 0-10 0v4z M10 21h4',
  settings: 'M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2 M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  camera: 'M3 5h13v14H3z M16 9l5-3v12l-5-3',
  bulb: 'M9 18h6 M10 22h4 M8 15a7 7 0 1 1 8 0l-1 3H9z',
  plug: 'M8 3v5 M16 3v5 M6 8h12v4a6 6 0 0 1-12 0z M12 18v4',
  lock: 'M5 10h14v11H5z M8 10V6a4 4 0 0 1 8 0v4 M12 14v3',
  smoke: 'M4 18h16v3H4z M8 15c-5-6 5-5 0-12 M14 15c-5-6 5-5 0-12',
  leak: 'M12 2c-3 5-8 9-8 13a8 8 0 0 0 16 0c0-4-5-8-8-13z',
  plus: 'M12 4v16 M4 12h16',
  back: 'M15 4l-8 8 8 8',
  play: 'M8 4l13 8-13 8z',
  shield: 'M12 2l9 4v6c0 5-4 8-9 10-5-2-9-5-9-10V6z M8 12l3 3 5-6',
  auto: 'M13 2L4 14h7l-1 8 9-12h-7z',
  cloud:'M5 18a4 4 0 0 1 0-8 7 7 0 0 1 13-2 5 5 0 0 1 1 10z M12 10v6 M9 13h6',
  service:'M4 7h16v14H4z M8 7V4h8v3 M4 12h16 M10 12v3h4v-3',
  sound:'M3 9h4l5-4v14l-5-4H3z M16 8a6 6 0 0 1 0 8 M19 5a10 10 0 0 1 0 14',
  mic:'M9 4a3 3 0 0 1 6 0v8a3 3 0 0 1-6 0z M5 11v1a7 7 0 0 0 14 0v-1 M12 19v3 M8 22h8',
  zoom:'M10 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16 M16 16l6 6 M7 10h6 M10 7v6',
  swap:'M3 7h17l-4-4 M21 17H4l4 4 M20 7l-4 4 M4 17l4-4',
  users:'M8 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M2 21v-2a6 6 0 0 1 12 0v2 M17 4a4 4 0 0 1 0 7 M16 15a5 5 0 0 1 6 5v1',
  globe:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20 M2 12h20 M12 2c5 5 5 15 0 20 M12 2c-5 5-5 15 0 20',
  text:'M3 5h18 M12 5v15 M8 20h8 M3 5v4 M21 5v4',
};

const PH_NAMES = {
  home: 'house',
  devices: 'squares-four',
  bell: 'bell',
  settings: 'gear',
  camera: 'video-camera',
  bulb: 'lightbulb',
  plug: 'plug',
  lock: 'lock',
  smoke: 'fire',
  leak: 'drop',
  plus: 'plus',
  back: 'caret-left',
  play: 'play',
  shield: 'shield-check',
  auto: 'lightning',cloud:'cloud-arrow-up',service:'briefcase', sound:'speaker-high',mic:'microphone',zoom:'magnifying-glass-plus',swap:'arrows-left-right',users:'users',globe:'globe',text:'text-aa',
};

const I = (n) =>
  `<span class="icon-wrap" aria-hidden="true"><i class="ph ph-${PH_NAMES[n] || 'squares-four'}"></i><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n] || ICONS.devices}"/></svg></span>`;

window.addEventListener('load', async () => {
  try {
    const fs = [...document.fonts].filter((f) => /Phosphor/i.test(f.family));
    if (fs.length) {
      await Promise.all(fs.filter((f) => f.family === 'Phosphor').map((f) => f.load()));
      if (fs.some((f) => f.status === 'loaded')) {
        document.documentElement.classList.add('ph-ready');
      }
    }
  } catch {
    // Fallback inline SVG icons remain active
  }
});

// Bilingual dictionary (Thai-first + English option in Settings)
const DICT = {
  th: {
    nav: { home: 'หน้าแรก', devices: 'อุปกรณ์', notifications: 'แจ้งเตือน', settings: 'ตั้งค่า' },
    titles: {
      home: '',
      devices: 'อุปกรณ์ทั้งหมด',
      notifications: 'ศูนย์แจ้งเตือน',
      settings: 'ตั้งค่า',
      detail: 'รายละเอียดอุปกรณ์',
      live: 'ภาพสดจากกล้อง',
      allcams: 'กล้องทั้งหมด',
      add: 'เพิ่มอุปกรณ์',
      event: 'รายละเอียดเหตุการณ์',
      setting: 'ตั้งค่า',
      automation: 'โหมดอัตโนมัติ',
    },
    types: {
      camera: 'กล้องวงจรปิด',
      bulb: 'หลอดไฟอัจฉริยะ',
      lock: 'กลอนประตูดิจิทัล',
      plug: 'ปลั๊กอัจฉริยะ',
      smoke: 'เซ็นเซอร์ควัน',
      leak: 'เซ็นเซอร์น้ำรั่ว',
    },
    presets: {
      empty: '1 · ลูกค้าใหม่ (0 อุปกรณ์)',
      one: '2 · กล้อง CCTV 1 ตัว',
      multi: '3 · กล้อง CCTV หลายตัว',
      mixed: '4 · กล้องและอุปกรณ์ Smart Home',
      smart: '5 · มีอุปกรณ์แต่ไม่มีกล้อง',
      offline: '6 · มีอุปกรณ์ออฟไลน์',
      alert: '7 · มีเหตุการณ์สำคัญ (เซ็นเซอร์)',
      loading: '8 · กำลังโหลด / ข้อมูลไม่ครบ',
    },
    all: 'ทั้งหมด',
    unread: 'ยังไม่อ่าน',
    read: 'อ่านแล้ว',
    addBtn: 'เพิ่ม',
    addFirstBtn: 'เพิ่มอุปกรณ์ชิ้นแรก',
    viewAll: 'ดูทั้งหมด',
    liveBtn: 'ดูภาพสด',
    switchCam: 'สลับกล้อง',
    detailBtn: 'รายละเอียด',
    viewBtn: 'ดู',
    turnOn: 'เปิด',
    turnOff: 'ปิด',
    turnOnFull: 'เปิดอุปกรณ์',
    turnOffFull: 'ปิดอุปกรณ์',
    lockBtn: 'ล็อกประตู',
    unlockBtn: 'ปลดล็อกประตู',
    retryBtn: 'ลองเชื่อมต่ออีกครั้ง',
    checkAgain: 'ตรวจสอบอีกครั้ง',
    seeEvents: 'ดูเหตุการณ์',
    saveBtn: 'บันทึกการตั้งค่า',
    sending: 'กำลังส่ง…',
    cmdOk: 'ดำเนินการสำเร็จ',
    cmdFail: 'คำสั่งไม่สำเร็จ · ลองอีกครั้ง',
    offlineMsg: 'ไม่สามารถแสดงภาพได้',
    statusText: {
      offline: 'ออฟไลน์',
      online: 'ออนไลน์',
      locked: 'ล็อกแล้ว',
      unlocked: 'ไม่ได้ล็อก',
      triggered: 'ตรวจพบเหตุผิดปกติ',
      normal: 'ปกติ',
      on: 'เปิดอยู่',
      off: 'ปิดอยู่',
    },
    protoBadge: 'ต้นแบบ · 100%',
  },
  en: {
    nav: { home: 'Home', devices: 'Devices', notifications: 'Alerts', settings: 'Settings' },
    titles: {
      home: '',
      devices: 'All Devices',
      notifications: 'Alerts',
      settings: 'Settings',
      detail: 'Device Detail',
      live: 'Camera Live',
      allcams: 'All Cameras',
      add: 'Add Device',
      event: 'Event Detail',
      setting: 'Settings',
      automation: 'Automation',
    },
    types: {
      camera: 'CCTV Camera',
      bulb: 'Smart Bulb',
      lock: 'Digital Door Lock',
      plug: 'Smart Plug',
      smoke: 'Smoke Sensor',
      leak: 'Water Leak Sensor',
    },
    presets: {
      empty: '1 · New User (0 Devices)',
      one: '2 · Single CCTV Camera',
      multi: '3 · Multiple CCTV Cameras',
      mixed: '4 · CCTV + Smart Home',
      smart: '5 · Smart Home (No CCTV)',
      offline: '6 · Device Offline',
      alert: '7 · Critical Sensor Alert',
      loading: '8 · Loading / Incomplete Data',
    },
    all: 'All',
    unread: 'Unread',
    read: 'Read',
    addBtn: 'Add',
    addFirstBtn: 'Add Your First Device',
    viewAll: 'View All',
    liveBtn: 'Live View',
    switchCam: 'Switch',
    detailBtn: 'Details',
    viewBtn: 'View',
    turnOn: 'On',
    turnOff: 'Off',
    turnOnFull: 'Turn On',
    turnOffFull: 'Turn Off',
    lockBtn: 'Lock Door',
    unlockBtn: 'Unlock Door',
    retryBtn: 'Retry Connection',
    checkAgain: 'Check Again',
    seeEvents: 'View Alerts',
    saveBtn: 'Save Settings',
    sending: 'Sending…',
    cmdOk: 'Action completed',
    cmdFail: 'Command failed · Try again',
    offlineMsg: 'Video unavailable',
    statusText: {
      offline: 'Offline',
      online: 'Online',
      locked: 'Locked',
      unlocked: 'Unlocked',
      triggered: 'Hazard Detected',
      normal: 'Normal',
      on: 'On',
      off: 'Off',
    },
    protoBadge: 'Prototype · 100%',
  },
};

const PRODUCT_PICS = {
  camera: 'device-camera-cube.png',
  cameraPro: 'device-camera-5pro.png',
  bulb: 'device-bulb.png',
  plug: 'smart-plug.webp',
  smoke: 'smoke-detect.png',
  lock: 'digital-lock.webp',
  leak: 'water-leak.webp',
};

let S;
let route = 'home';
let historyStack = [];
let filterRoom = 'ทั้งหมด';
let filterType = 'ทั้งหมด';
let filterNoti = 'ทั้งหมด';
let selectedId = '';
let addFlow = {};
let settingSub = '';
let modalLockId = null;
let modalHomePicker = false;
let undoSnapshot = null;
let feedback = '';
let commandFeedback = '';
let commandFeedbackMessage = '';
let commandFeedbackVersion = 0;
let lastAnnouncedFeedback = '';
const feedbackLive = document.createElement('div');
feedbackLive.setAttribute('role', 'status');
feedbackLive.setAttribute('aria-live', 'polite');
feedbackLive.setAttribute('aria-atomic', 'true');
feedbackLive.className = 'feedback-live';
document.body.appendChild(feedbackLive);
let generation = 0;

const t = () => DICT[S?.prefs?.language || 'th'];
const isEn = () => S?.prefs?.language === 'en';

const mk = (id, type, name, nameEn, room, roomEn, extra = {}) => ({
  id,
  type,
  name,
  nameEn,
  room,
  roomEn,
  online: true,
  on: false,
  brightness: 80,
  locked: true,
  triggered: false,
  camAlert: '',
  camWarn: '',
  lastSeen: '09:40',
  ...extra,
});

function addEvent(device, text, textEn, critical, severity = critical ? 'critical' : 'info') {
  S.events.unshift({
    id: 'e' + S.nextId++,
    deviceId: device.id,
    type: device.type,
    text,
    textEn,
    critical,
    severity,
    read: false,
    at: new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }),
  });
}

function reset(presetKey) {
  generation++;
  const cams = [
    mk('c1', 'camera', 'กล้องห้องนั่งเล่น', 'Living Room Camera', 'ห้องนั่งเล่น', 'Living Room', {
      photo: 'living-room-feed.webp',
      picKey: 'camera',
    }),
    mk('c2', 'camera', 'กล้องหน้าบ้าน', 'Front Door Camera', 'หน้าบ้าน', 'Front Door', {
      photo: 'entrance-feed.webp',
      picKey: 'cameraPro',
    }),
    mk('c3', 'camera', 'กล้องห้องนอน', 'Bedroom Camera', 'ห้องนอน', 'Bedroom', {
      photo: 'bedroom-feed.webp',
      picKey: 'camera',
    }),
  ];

  const smartDevs = [
    mk('b1', 'bulb', 'ไฟห้องนั่งเล่น', 'Living Room Bulb', 'ห้องนั่งเล่น', 'Living Room', { on: true }),
    mk('p1', 'plug', 'ปลั๊กข้างโซฟา', 'Sofa Smart Plug', 'ห้องนั่งเล่น', 'Living Room', { on: false }),
    mk('l1', 'lock', 'กลอนประตูหน้าบ้าน', 'Front Door Lock', 'หน้าบ้าน', 'Front Door', { locked: true }),
    mk('s1', 'smoke', 'เซ็นเซอร์ควัน', 'Smoke Sensor', 'ห้องครัว', 'Kitchen'),
    mk('w1', 'leak', 'เซ็นเซอร์น้ำรั่ว', 'Water Leak Sensor', 'ห้องครัว', 'Kitchen'),
  ];

  let ds = [];
  if (presetKey === 'empty') ds = [];
  else if (presetKey === 'one') ds = cams.slice(0, 1);
  else if (presetKey === 'multi') ds = cams;
  else if (presetKey === 'smart') ds = smartDevs;
  else ds = [...cams.slice(0, 2), ...smartDevs];

  const prevPrefs = S?.prefs;
  S = {
    activeHomeId: 'home-a',
    homeName: 'บ้านของฉัน',
    homeNameEn: 'My Home',
    homes: [
      { id: 'home-a', name: 'บ้านของฉัน', nameEn: 'My Home', devices: ds, events: null },
      {
        id: 'home-b',
        name: 'คอนโดสุขุมวิท',
        nameEn: 'Sukhumvit Condo',
        devices: [
          mk('c10', 'camera', 'กล้องคอนโด', 'Condo Camera', 'ห้องนั่งเล่น', 'Living Room', { photo: 'entrance-feed.webp', picKey: 'cameraPro' }),
          mk('b10', 'bulb', 'ไฟห้องนอนคอนโด', 'Condo Bulb', 'ห้องนอน', 'Bedroom', { on: false }),
          mk('l10', 'lock', 'กลอนประตูคอนโด', 'Condo Lock', 'หน้าบ้าน', 'Front Door', { locked: true }),
        ],
        events: [],
      },
    ],
    rooms: ['ห้องนั่งเล่น', 'หน้าบ้าน', 'ห้องนอน', 'ห้องครัว'],
    members: ['ฉัน (เจ้าของบ้าน)'],
    devices: ds,
    events: [],
    scenes: [
      { id: 'sc1', name: 'ออกจากบ้าน (ปิดไฟ/ปลั๊ก + ล็อกประตู)', nameEn: 'Away Mode (Lights/Plugs Off + Lock)', active: false },
      { id: 'sc2', name: 'เข้านอน (ปิดไฟทั้งหมด)', nameEn: 'Bedtime (All Bulbs Off)', active: false },
    ],
    prefs: prevPrefs ? { ...prevPrefs } : { alerts: true, language: 'th', dark: false, large: false },
    loading: presetKey === 'loading',
    failNext: false,
    pendingId: null,
    liveSession: { sound: false, talk: false, zoom: 1 },
    nextId: 100,
  };

  if (ds.some((d) => d.type === 'camera')) {
    addEvent(ds[0], 'ตรวจพบการเคลื่อนไหว', 'Motion detected', false);
  }
  if (presetKey === 'offline' && ds.length) {
    ds[0].online = false;
  }
  if (presetKey === 'alert') {
    const smoke = ds.find((d) => d.type === 'smoke');
    if (smoke) {
      smoke.triggered = true;
      addEvent(smoke, 'ตรวจพบควันผิดปกติ', 'Smoke detected', true);
    }
  }

  txInit(presetKey);
  route = 'home';
  historyStack = [];
  filterRoom = 'ทั้งหมด';
  filterType = 'ทั้งหมด';
  filterNoti = 'ทั้งหมด';
  selectedId = '';
  addFlow = {};
  modalLockId = null;
  modalHomePicker = false;
  undoSnapshot = null;
  feedback = '';
  commandFeedback = '';
  commandFeedbackMessage = '';
  commandFeedbackVersion++;
  if ($('#fail')) $('#fail').checked = false;
  syncLabControls();
  render();
}

const cams = () => S.devices.filter((d) => d.type === 'camera');
const getDev = (id) => S.devices.find((d) => d.id === id);
const currentCam = () => cams().find((d) => d.id === selectedId) || cams()[0];
const unreadCount = () => S.events.filter((e) => !e.read).length;
const devName = (d) => (isEn() ? d.nameEn || d.name : d.name);
const devRoom = (d) => (isEn() ? d.roomEn || d.room : d.room);

const btn = (label, act, val = '', cls = '', extra = '') =>
  `<button type="button" class="${cls}" data-a="${act}" data-v="${esc(val)}" ${extra}>${label}</button>`;

const sectionHead = (title, action = '') =>
  `<div class="section-title"><h2>${title}</h2>${action}</div>`;

function statusLabel(d) {
  const st = t().statusText;
  if (!d.online) return st.offline;
  if (d.type === 'camera') {
    if (d.camAlert === 'fire') return isEn() ? 'Fire detected' : 'ตรวจพบไฟไหม้';
    if (d.camAlert === 'tamper') return isEn() ? 'View obstructed' : 'บดบังหน้ากล้อง';
    if (d.camWarn === 'stranger') return isEn() ? 'Stranger detected' : 'พบคนแปลกหน้า';
    return st.online;
  }
  if (d.type === 'lock') return d.locked ? st.locked : st.unlocked;
  if (d.type === 'smoke' || d.type === 'leak') return d.triggered ? st.triggered : st.normal;
  return d.on ? st.on : st.off;
}

function deviceIconHtml(d) {
  const picKey = d.picKey || d.type;
  const src = PRODUCT_PICS[picKey];
  return `<span class="device-icon">${src ? `<img alt="" src="assets/${src}">` : I(d.type)}</span>`;
}

// T1: Trustworthy Home Summary (never claims "safe" when offline/loading/unlocked/alert)
function renderSummary() {
  const off = S.devices.filter((d) => !d.online);
  const hazard = S.devices.filter((d) => d.triggered);
  const camWarnings = S.devices.filter((d) => d.online && !d.triggered && d.camWarn);
  const lightsOn = S.devices.filter((d) => d.type === 'bulb' && d.online && d.on).length;
  const plugsOn = S.devices.filter((d) => d.type === 'plug' && d.online && d.on).length;
  const unlocked = S.devices.filter((d) => d.type === 'lock' && d.online && !d.locked);

  let cls = 'safe';
  let title = isEn() ? 'No anomalies observed' : 'ไม่พบเหตุผิดปกติจากอุปกรณ์';
  let note = isEn() ? 'Based on connected devices only' : 'ข้อมูลจากอุปกรณ์ที่เชื่อมต่อเท่านั้น';

  if (hazard.length) {
    cls = 'alert';
    title = isEn() ? 'Action needed: Hazard detected' : 'มีเหตุที่ต้องตรวจสอบ';
    note = hazard.map((d) => d.camAlert ? `${devName(d)} (${statusLabel(d)})` : devName(d)).join(' · ') + (S.loading || off.length ? (isEn()?' · Data incomplete':' · ข้อมูลยังไม่ครบ') : '');
  } else if (S.loading) {
    cls = 'warn';
    title = isEn() ? 'Checking home status…' : 'กำลังตรวจสอบข้อมูล';
    note = isEn() ? 'Status cannot be confirmed yet' : 'ยังไม่สามารถยืนยันสถานะได้';
  } else if (off.length) {
    cls = 'warn';
    title = isEn() ? 'Incomplete home data' : 'ข้อมูลบ้านไม่ครบ';
    note = isEn()
      ? `${off.length} device(s) offline · Check connection`
      : `${off.length} อุปกรณ์ออฟไลน์ · ตรวจสอบการเชื่อมต่อ`;
  } else if (camWarnings.length) {
    cls = 'warn';
    title = isEn() ? 'Camera warning: Stranger detected' : 'แจ้งเตือนจากกล้อง: พบคนแปลกหน้า';
    note = camWarnings.map((d) => `${devName(d)} · ${isEn() ? 'Restricted area' : 'พื้นที่ต้องห้าม'}`).join(' · ');
  } else if (unlocked.length) {
    cls = 'warn';
    title = isEn() ? 'Door lock is unlocked' : 'มีประตูที่ยังไม่ได้ล็อก';
    note = unlocked.map(devName).join(' · ');
  }

  const chips = [];
  if (cams().length) {
    const onCams = cams().filter((c) => c.online).length;
    chips.push(['camera',isEn() ? `Cameras ${onCams}/${cams().length} online` : `กล้องออนไลน์ ${onCams}/${cams().length}`]);
  }
  if (S.devices.some((d) => d.type === 'bulb')) {
    const n=S.devices.filter(d=>d.type==='bulb'&&!d.online).length; chips.push(['bulb',(isEn() ? `Lights on: ${lightsOn}` : `ไฟเปิด ${lightsOn} ดวง`)+(n?(isEn()?' · Unknown '+n:' · ไม่ทราบ '+n):'')]);
  }
  if (S.devices.some((d) => d.type === 'plug')) {
    const n=S.devices.filter(d=>d.type==='plug'&&!d.online).length; chips.push(['plug',(isEn() ? `Plugs on: ${plugsOn}` : `ปลั๊กเปิด ${plugsOn} จุด`)+(n?(isEn()?' · Unknown '+n:' · ไม่ทราบ '+n):'')]);
  }
  if (S.devices.some((d) => d.type === 'lock')) {
    const lockDev = S.devices.find((d) => d.type === 'lock');
    chips.push(['lock',isEn()? `Door: ${statusLabel(lockDev)}` : `ประตู: ${statusLabel(lockDev)}`]);
  }

  const latest = S.events[0];
  const latestText = latest
    ? `${isEn() ? 'Latest' : 'ล่าสุด'}: ${isEn() ? latest.textEn : latest.text} · ${latest.at}`
    : '';

  return `
    <div class="card status ${cls}" aria-live="polite">
      <div class="status-top"><span class="status-medallion">${I('shield')}</span><div class="status-copy"><div class="headline">${esc(title)}</div><p class="muted">${esc(note)}</p></div></div>
      ${!S.loading && chips.length ? `<div class="pills">${chips.map(([ico,c]) => `<span class="pill">${I(ico)}<span>${esc(c)}</span></span>`).join('')}</div>` : ''}
      ${!S.loading && latestText ? `<small class="status-latest">${esc(latestText)}</small>` : ''}
      ${(hazard.length || camWarnings.length) ? btn(t().seeEvents, 'nav', 'notifications', 'secondary') : ''}
      ${!hazard.length && !camWarnings.length && (off.length || S.loading) ? btn(t().checkAgain, 'retry', '', 'secondary') : ''}
    </div>
  `;
}

function renderPreview(d, isLive = false) {
  const canShow = d.online && !S.loading;
  const badgeText = isLive
    ? (isEn() ? 'Simulated Live' : 'ภาพสดจำลอง')
    : (isEn() ? 'Camera Preview' : 'ภาพตัวอย่าง');
  const offBadge = S.loading
    ? (isEn() ? 'Loading…' : 'กำลังโหลด')
    : t().statusText.offline;

  return `
    <div class="preview">
      ${
        canShow
          ? `<img alt="${esc(devName(d))}" src="assets/${d.photo || 'living-room-feed.webp'}" style="transform:scale(${isLive ? S.liveSession.zoom : 1})">
             <span class="badge"><span class="feed-dot"></span>${badgeText}</span>`
          : `<p>${esc(S.loading ? (isEn() ? 'Loading feed…' : 'กำลังโหลดภาพ…') : t().offlineMsg)}</p>
             <span class="badge is-offline">${esc(offBadge)}</span>`
      }
      ${isLive ? '' : btn(`${I('play')} ${t().liveBtn}`, 'live', d.id, 'live-play')}
    </div>
  `;
}

function renderCameraCard(d) {
  const showSwitch = cams().length > 1 && route !== 'allcams';
  const rankCls = d.camAlert ? 'is-alert' : d.camWarn ? 'is-warn' : '';
  const dotCls = d.camAlert ? 'alert' : d.camWarn ? 'warn' : d.online ? 'online' : '';
  return `
    <article class="card camera ${rankCls}">
      <div class="camera-foot row between">
        <div class="camera-identity">${deviceIconHtml(d)}<div>
          <strong>${esc(devName(d))}</strong>
          <p class="muted camera-meta"><span class="connection-dot ${dotCls}"></span>${esc(statusLabel(d))} · ${esc(devRoom(d))}</p>
        </div></div>
        ${showSwitch ? btn(I('swap')+'<span>'+t().switchCam+'</span>', 'switch', '', 'plain camera-switch') : ''}
      </div>
      ${renderPreview(d, false)}
    </article>
  `;
}

function renderDeviceCard(d) {
  const isToggleable = d.type === 'bulb' || d.type === 'plug';
  const isAlert = d.triggered || (d.type === 'lock' && !d.locked);
  const stateCls = `${isToggleable && d.on && d.online ? 'powered' : ''} ${isAlert ? 'is-alert' : ''} ${!d.online ? 'is-offline' : ''}`;
  const isBusy = S.pendingId === d.id;

  return `
    <article class="card device ${stateCls}">
      ${btn(`<span class="device-identity">${deviceIconHtml(d)}<span class="device-copy"><span class="name">${esc(devName(d))}</span><small>${esc(devRoom(d))}</small></span></span>`, 'detail', d.id, 'device-open', `aria-label="${esc(t().detailBtn+' '+devName(d))}"`)}
      <div class="act">
        <span class="status-label">${esc(isBusy ? t().sending : statusLabel(d))}</span>
        ${
          isToggleable
            ? btn(
                '<span class="switch-track"><span></span></span>',
                'toggle',
                d.id,
                `device-switch ${d.on ? 'is-on' : ''}`,
                `role="switch" aria-checked="${d.on}" ${!d.online ? 'disabled' : S.pendingId ? `aria-disabled="true"${isBusy ? ' aria-busy="true"' : ''}` : ''} aria-label="${esc((isBusy ? t().sending : (d.on ? t().turnOff : t().turnOn)) + ' ' + devName(d))}"`
              )
            : btn(t().viewBtn, 'detail', d.id)
        }
      </div>

    </article>
  `;
}

function renderHome() {
  if (!S.devices.length && !S.loading) {
    return `
      <div class="card hero-empty">
        <div class="onboard-art"><div class="onboard-halo"></div><img class="onboard-bulb" src="assets/device-bulb.png" alt=""><img class="onboard-camera" src="assets/device-camera-5pro.png" alt=""><img class="onboard-plug" src="assets/smart-plug.webp" alt=""></div>
        <h2 class="hero-empty-title">${isEn() ? 'Welcome to TrueX' : 'ยินดีต้อนรับสู่ TrueX'}</h2>
        <p>${
          isEn()
            ? 'Add your first TrueX camera or smart home device to monitor real-time status.'
            : 'เริ่มดูแลบ้านของคุณด้วยการเพิ่มกล้องหรืออุปกรณ์ชิ้นแรก ระบบจะแสดงสถานะเมื่อเชื่อมต่อแล้ว'
        }</p>
        ${btn(t().addFirstBtn, 'add', '', 'primary full')}
        <small>${
          isEn()
            ? 'Supports: CCTV, Smart Bulb, Door Lock, Plug, Smoke & Water Leak Sensors'
            : 'รองรับ: กล้อง CCTV · หลอดไฟ · กลอนประตู · ปลั๊ก · เซ็นเซอร์ควัน · เซ็นเซอร์น้ำรั่ว'
        }</small>
      </div>
    `;
  }

  const primaryCam = currentCam();
  const devPriority = (d) => d.triggered ? 0 : !d.online ? 1 : (d.type === 'lock' && !d.locked) ? 2 : 3;
  const nonCams = S.devices.filter((d) => d.type !== 'camera').sort((a, b) => devPriority(a) - devPriority(b));

  if (S.loading) {
    return `
      ${renderSummary()}
      <section class="section stack">
        <div class="skeleton" role="status" aria-busy="true">${isEn() ? 'Loading cameras and devices…' : 'กำลังโหลดข้อมูลกล้องและอุปกรณ์…'}</div>
      </section>
    `;
  }

  return `
    ${renderSummary()}
    ${
      primaryCam
        ? `<section class="section">
            ${sectionHead(
              isEn() ? 'CCTV Camera' : 'กล้องวงจรปิด',
              cams().length > 1 ? btn(`${t().viewAll} (${cams().length})`, 'allcams', '', 'plain') : ''
            )}
            ${renderCameraCard(primaryCam)}
          </section>`
        : ''
    }
    ${
      nonCams.length
        ? `<section class="section">
            ${sectionHead(
              isEn() ? 'Home Devices' : 'ควบคุมอุปกรณ์ในบ้าน',
              btn(t().viewAll, 'nav', 'devices', 'plain')
            )}
            <div class="grid">${nonCams.slice(0, 4).map(renderDeviceCard).join('')}</div>
          </section>`
        : ''
    }
    ${
      !primaryCam
        ? `<div class="card section row between">
            <span>${isEn() ? 'Add a CCTV camera to view live home video' : 'เพิ่มกล้องเพื่อดูภาพสดจากบ้าน'}</span>
            ${btn(isEn() ? 'Add Camera' : 'เพิ่มกล้อง', 'add', 'camera', 'secondary')}
          </div>`
        : ''
    }
  `;
}

function renderDevices() {
  if (filterRoom !== 'ทั้งหมด' && !S.rooms.includes(filterRoom)) filterRoom = 'ทั้งหมด';
  const ds = S.devices.filter((d) => {
    const matchRoom = filterRoom === 'ทั้งหมด' || d.room === filterRoom;
    const matchType = filterType === 'ทั้งหมด' || d.type === filterType;
    return matchRoom && matchType;
  });

  const roomList = ['ทั้งหมด', ...S.rooms];
  const typeList = ['ทั้งหมด', ...Object.keys(t().types)];

  return `
    ${S.loading ? `<div class="card status warn" role="status"><div class="status-copy"><div class="headline">${isEn() ? 'Checking device status…' : 'กำลังตรวจสอบข้อมูลอุปกรณ์…'}</div><p class="muted">${isEn() ? 'Displayed states may not be current yet' : 'สถานะที่แสดงอาจยังไม่เป็นปัจจุบัน'}</p></div></div>` : ''}
    <div class="filters" role="group" aria-label="${isEn() ? 'Filter by room' : 'กรองตามห้อง'}">
      ${roomList.map((r) => btn(esc(r === 'ทั้งหมด' ? t().all : r), 'room', r, filterRoom === r ? 'active' : '', `aria-pressed="${filterRoom === r}"`)).join('')}
    </div>
    <div class="filters" role="group" aria-label="${isEn() ? 'Filter by category' : 'กรองตามประเภท'}">
      ${typeList
        .map((tp) => btn(esc(tp === 'ทั้งหมด' ? t().all : t().types[tp]), 'type', tp, filterType === tp ? 'active' : '', `aria-pressed="${filterType === tp}"`))
        .join('')}
    </div>
    <p class="muted">${ds.length} ${isEn() ? 'device(s)' : 'อุปกรณ์'}</p>
    <div class="grid section">${ds.map(renderDeviceCard).join('')}</div>
    ${!ds.length ? `<div class="empty-note">${isEn() ? 'No devices match this filter' : 'ไม่พบอุปกรณ์ในตัวกรองนี้'}</div>` : ''}
    <div class="section stack">
      ${btn(`+ ${t().addBtn}`, 'add', '', 'primary full')}
      ${btn(`${I('auto')} <span>${isEn() ? 'Automation / Scenes' : 'โหมดอัตโนมัติ / Scenes'}</span> ›`, 'automation', '', 'listrow')}
    </div>
  `;
}

function renderAutomation() {
  return `
    <div class="stack">
      <p class="muted">${
        isEn()
          ? 'Run several device actions together.'
          : 'สั่งงานอุปกรณ์หลายชิ้นพร้อมกัน'
      }</p>
      ${S.scenes
        .map(
          (sc) => `
        <div class="card row between">
          <div>
            <strong>${esc(isEn() ? sc.nameEn : sc.name)}</strong>
            <p class="muted">${sc.active ? (isEn() ? 'Active' : 'กำลังทำงาน') : (isEn() ? 'Standby' : 'พร้อมใช้งาน')}</p>
          </div>
          ${btn(isEn() ? 'Run' : 'สั่งงาน', 'runScene', sc.id, 'secondary')}
        </div>
      `
        )
        .join('')}
    </div>
  `;
}

function renderDetail() {
  const d = getDev(selectedId);
  if (!d) return renderHome();
  if (d.type === 'camera') return renderLive();

  const isBusy = S.pendingId === d.id;
  const busyAttr = !d.online ? 'disabled' : S.pendingId ? `aria-disabled="true"${isBusy ? ' aria-busy="true"' : ''}` : '';
  let primaryAction = '';
  if (d.type === 'lock') {
    primaryAction = btn(
      d.locked ? t().unlockBtn : t().lockBtn,
      'lock',
      d.id,
      'primary full',
      busyAttr
    );
  } else if (d.type === 'bulb' || d.type === 'plug') {
    primaryAction = btn(
      d.on ? t().turnOffFull : t().turnOnFull,
      'toggle',
      d.id,
      'primary full',
      busyAttr
    );
  } else {
    primaryAction = btn(t().seeEvents, 'deviceevents', d.id, 'secondary full');
  }

  return `
    <div class="card stack">
      <div class="row">
        ${deviceIconHtml(d)}
        <div>
          <h2>${esc(devName(d))}</h2>
          <p class="muted">${esc(devRoom(d))} · <strong>${esc(isBusy ? t().sending : S.loading ? (isEn() ? 'Checking status' : 'กำลังตรวจสอบข้อมูล') : statusLabel(d))}</strong></p>
        </div>
      </div>
      ${primaryAction}
      ${
        d.type === 'bulb'
          ? `<label class="form">
              <span>${isEn() ? 'Brightness' : 'ความสว่าง'}: ${d.brightness}%</span>
              <input aria-label="${isEn() ? 'Brightness' : 'ความสว่าง'}" type="range" min="1" max="100" value="${d.brightness}" data-bright="${d.id}" ${!d.online || !d.on ? 'disabled' : S.pendingId ? `aria-disabled="true"${isBusy ? ' aria-busy="true"' : ''}` : ''}>
            </label>`
          : ''
      }
      ${!d.online ? btn(t().retryBtn, 'retry', d.id, 'secondary full') : ''}
    </div>
    <div class="section card form">
      <h3>${isEn() ? 'Device Settings' : 'ตั้งค่าอุปกรณ์'}</h3>
      <label>${isEn() ? 'Device Name' : 'ชื่ออุปกรณ์'}<input id="devname" value="${esc(d.name)}"></label>
      <label>${isEn() ? 'Room' : 'ห้อง'}
        <select id="devroom">${S.rooms.map((r) => `<option ${r === d.room ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select>
      </label>
      ${btn(t().saveBtn, 'saveDevice', d.id, 'full')}
    </div>
  `;
}

function renderLive() {
  const d = currentCam();
  if (!d) return renderHome();

  const dotCls = d.camAlert ? 'alert' : d.camWarn ? 'warn' : d.online ? 'online' : '';
  return `
    <div class="live stack">
      <div class="card camera ${d.camAlert ? 'is-alert' : d.camWarn ? 'is-warn' : ''}">
        ${renderPreview(d, true)}
        <div class="camera-foot row between">
          <div>
            <h2>${esc(devName(d))}</h2>
            <p class="muted camera-meta"><span class="connection-dot ${dotCls}"></span>${esc(statusLabel(d))} · ${esc(devRoom(d))}</p>
          </div>
        </div>
      </div>
      ${
        d.online && (d.camAlert || d.camWarn)
          ? `<div class="card status ${d.camAlert ? 'alert' : 'warn'}"><div class="status-top"><span class="status-medallion">${I('shield')}</span><div class="status-copy"><div class="headline">${esc(statusLabel(d))}</div><p class="muted">${esc(d.camAlert ? (isEn() ? 'Critical camera detection active' : 'เหตุสำคัญจากกล้องกำลังทำงาน') : (isEn() ? 'Restricted area warning from camera' : 'แจ้งเตือนพื้นที่ต้องห้ามจากกล้อง'))}</p></div></div>${btn(t().seeEvents, 'deviceevents', d.id, 'secondary')}</div>`
          : ''
      }
      ${
        S.liveSession.talk && d.online
          ? `<div class="talk-banner" role="status">${I('camera')} <span>${isEn() ? 'Simulated 2-way talk active' : 'กำลังพูดคุยผ่านกล้อง (จำลอง)'}</span></div>`
          : ''
      }
      <div class="live-controls">
        ${btn(I('sound')+'<span>'+(S.liveSession.sound ? (isEn() ? 'Mute' : 'ปิดเสียง') : (isEn() ? 'Sound On' : 'เปิดเสียง'))+'</span>', 'sound', '', S.liveSession.sound ? 'active' : '', `${!d.online ? 'disabled' : ''} aria-pressed="${S.liveSession.sound}"`)}
        ${btn(I('mic')+'<span>'+(S.liveSession.talk ? (isEn() ? 'Stop Talk' : 'หยุดพูด') : (isEn() ? 'Talk' : 'พูดผ่านกล้อง'))+'</span>', 'talk', '', S.liveSession.talk ? 'active' : '', `${!d.online ? 'disabled' : ''} aria-pressed="${S.liveSession.talk}"`)}
        ${btn(I('zoom')+`<span>${isEn() ? 'Zoom' : 'ซูม'} ${S.liveSession.zoom}×</span>`, 'zoom', '', S.liveSession.zoom > 1 ? 'active' : '', !d.online ? 'disabled' : '')}
        ${btn(I('swap')+'<span>'+t().switchCam+'</span>', 'switch', '', '', cams().length < 2 ? 'disabled' : '')}
      </div>
      ${
        !d.online
          ? `<div class="card stack">
              <p>${isEn() ? 'Camera is offline. Check network and retry.' : 'กล้องไม่ได้เชื่อมต่อ ตรวจสอบเครือข่ายแล้วลองใหม่'}</p>
              ${btn(t().retryBtn, 'retry', d.id, 'primary full')}
            </div>`
          : ''
      }
      ${btn(`${t().viewAll} (${cams().length})`, 'allcams', '', 'full')}
      ${btn(isEn() ? 'Recent Camera Events' : 'เหตุการณ์ล่าสุดจากกล้อง', 'deviceevents', d.id, 'full')}
      <p class="muted">${isEn() ? 'Simulated video & audio only. No real camera or mic.' : 'ภาพและเสียงเป็นการจำลอง ไม่มีการเปิดกล้องหรือไมโครโฟนจริง'}</p>
    </div>
  `;
}

function renderAllCams() {
  return `<div class="stack">${cams().map(renderCameraCard).join('')}</div>`;
}

function renderNotifications() {
  const list = S.events.filter((e) => {
    if (filterNoti === 'ทั้งหมด') return true;
    if (filterNoti === 'ยังไม่อ่าน') return !e.read;
    return e.type === filterNoti || e.deviceId === filterNoti;
  });

  const filters = ['ทั้งหมด', 'ยังไม่อ่าน', ...Object.keys(t().types)];
  const filteredDev = !filters.includes(filterNoti) ? getDev(filterNoti) : null;

  return `
    <div class="filters" role="group" aria-label="${isEn() ? 'Filter alerts' : 'กรองการแจ้งเตือน'}">
      ${filters
        .map((f) => {
          const label = f === 'ทั้งหมด' ? t().all : f === 'ยังไม่อ่าน' ? t().unread : t().types[f];
          return btn(esc(label), 'nf', f, filterNoti === f ? 'active' : '', `aria-pressed="${filterNoti === f}"`);
        })
        .join('')}
    </div>
    ${filteredDev ? `<div class="row between"><span class="muted">${isEn() ? 'Filtered by device' : 'กรองตามอุปกรณ์'}: <strong>${esc(devName(filteredDev))}</strong></span>${btn(isEn() ? 'Show all' : 'แสดงทั้งหมด', 'nf', 'ทั้งหมด', 'plain')}</div>` : ''}
    ${S.events.length ? btn(isEn() ? 'Mark all as read' : 'อ่านทั้งหมด', 'readAll', '', 'plain full') : ''}
    <div class="stack section event-list">
      ${list
        .map((e) => {
          const d = getDev(e.deviceId);
          const dTitle = d ? devName(d) : (isEn() ? 'Device' : 'อุปกรณ์');
          const msg = isEn() ? e.textEn : e.text;
          return btn(
            `<span class="event-row-content"><span class="event-icon">${I(e.type||'bell')}</span><span><strong>${esc(msg)}</strong><br><small>${esc(dTitle)} · ${esc(e.at)}</small></span></span>
             <span class="event-read">${!e.read ? t().unread : t().read} <span aria-hidden="true">›</span></span>`,
            'event',
            e.id,
            `listrow ${e.critical ? 'critical' : e.severity === 'warning' ? 'warning' : ''} ${e.read ? '' : 'unread-event'}`
          );
        })
        .join('')}
    </div>
    ${!list.length ? `<div class="empty-note">${isEn() ? 'No notifications in this filter' : 'ไม่มีการแจ้งเตือนในหมวดนี้'}</div>` : ''}
  `;
}

function renderEventDetail() {
  const e = S.events.find((x) => x.id === selectedId);
  if (!e) return renderNotifications();
  const d = getDev(e.deviceId);
  const sevCls = e.critical ? 'status alert' : e.severity === 'warning' ? 'status warn' : '';
  return `
    <div class="card stack ${sevCls}">
      <h2>${esc(isEn() ? e.textEn : e.text)}</h2>
      <p>${esc(d ? devName(d) : '')} · ${esc(e.at)}</p>
      <p>${
        e.critical
          ? (isEn()
              ? 'Read status does not clear an active hazard.'
              : 'การกดอ่านไม่ใช่การยืนยันว่าเหตุอันตรายสิ้นสุดแล้ว')
          : e.severity === 'warning'
            ? (isEn()
                ? 'Camera warning event. Check live view or source device.'
                : 'แจ้งเตือนระดับเฝ้าระวังจากกล้อง ควรตรวจสอบภาพสดหรืออุปกรณ์ต้นทาง')
            : (isEn() ? 'Simulated device event log.' : 'บันทึกเหตุการณ์จากอุปกรณ์จำลอง')
      }</p>
      ${d ? btn(isEn() ? 'Open Source Device' : 'ดูอุปกรณ์ต้นทาง', 'detail', d.id, 'primary full') : ''}
    </div>
  `;
}

function renderAddPage() {
  if (!addFlow.step) {
    return `
      <div class="card stack">
        <h2>${isEn() ? 'Choose Setup Method' : 'เลือกวิธีเพิ่มอุปกรณ์'}</h2>
        <p class="muted">${isEn() ? 'Power on your TrueX device and keep it nearby.' : 'เสียบปลั๊กหรือเปิดอุปกรณ์ TrueX ให้พร้อมเชื่อมต่อ'}</p>
        ${btn(isEn() ? 'Scan QR Code (Simulated)' : 'สแกน QR (จำลอง)', 'method', 'qr', 'primary full')}
        ${btn(isEn() ? 'Search Nearby (Simulated)' : 'ค้นหาใกล้เคียง (จำลอง)', 'method', 'nearby', 'full')}
        ${btn(isEn() ? 'Add Manually (6 Categories)' : 'เลือกอุปกรณ์ด้วยตนเอง (6 หมวด)', 'method', 'manual', 'full')}
      </div>
    `;
  }

  if (addFlow.step === 1) {
    if (addFlow.method === 'qr') {
      return `
        <div class="stack">
          <div class="qr-box">
            <div class="qr-frame">QR VIEWFINDER</div>
            <p>${isEn() ? 'Point camera at QR code on TrueX device' : 'ส่องกรอบไปที่ QR ใต้ฐานอุปกรณ์ TrueX (จำลอง)'}</p>
            ${btn(isEn() ? 'Simulate QR Found (Camera)' : 'จำลองสแกนพบกล้อง TrueX', 'choose', 'camera', 'primary full')}
          </div>
          ${btn(isEn() ? 'Select category manually' : 'เลือกประเภทอุปกรณ์ด้วยตนเอง', 'method', 'manual', 'secondary full')}
        </div>
      `;
    }

    if (addFlow.method === 'nearby') {
      return `
        <div class="stack">
          <div class="card stack">
            <h3>${isEn() ? 'Nearby TrueX Devices Found' : 'พบอุปกรณ์ใกล้เคียง (จำลอง)'}</h3>
            <p class="muted">${isEn() ? 'Select a discovered device to continue setup:' : 'เลือกอุปกรณ์ที่ค้นพบเพื่อตั้งค่า:'}</p>
            ${['camera', 'bulb', 'plug', 'lock', 'smoke', 'leak']
              .map((tp) => btn(`${deviceIconHtml({ type: tp })}<span>${esc(t().types[tp])}</span> ›`, 'choose', tp, 'listrow nearby-device'))
              .join('')}
          </div>
        </div>
      `;
    }

    return `
      <div class="stack">
        <h2>${isEn() ? 'Select TrueX Product' : 'เลือกประเภทสินค้า TrueX'}</h2>
        <p class="muted">${isEn() ? '6 supported TrueX smart home categories' : 'รองรับสินค้าจริงทั้ง 6 หมวด'}</p>
        <div class="grid">
          ${Object.entries(t().types)
            .map(([tp, label]) => btn(`${deviceIconHtml({ type: tp })}<span>${esc(label)}</span>`, 'choose', tp))
            .join('')}
        </div>
      </div>
    `;
  }

  if (addFlow.step === 2) {
    return `
      <div class="card form">
        <h2>${esc(t().types[addFlow.type])}</h2>
        <label>${isEn() ? 'Device Name' : 'ชื่ออุปกรณ์'}
          <input id="addname" value="${esc(addFlow.name || t().types[addFlow.type])}">
        </label>
        <label>${isEn() ? 'Room' : 'เลือกห้อง'}
          <select id="addroom">${S.rooms.map((r) => `<option ${r === addFlow.room ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select>
        </label>
        ${btn(isEn() ? 'Connect Device' : 'เชื่อมต่ออุปกรณ์', 'pair', '', 'primary full')}
      </div>
    `;
  }

  const stateTitle = {
    3: isEn() ? 'Connecting…' : 'กำลังเชื่อมต่อ…',
    4: isEn() ? 'Device Added' : 'เพิ่มอุปกรณ์สำเร็จ',
    5: isEn() ? 'Connection Failed' : 'เชื่อมต่อไม่สำเร็จ',
  }[addFlow.step];

  return `
    <div class="card hero-empty" aria-live="polite">
      ${I(addFlow.step === 4 ? 'shield' : 'devices')}
      <h2>${esc(stateTitle)}</h2>
      <p>${esc(addFlow.name || '')}</p>
      ${
        addFlow.step === 4
          ? `${btn(isEn() ? 'Go to Devices' : 'ไปหน้าอุปกรณ์', 'nav', 'devices', 'primary full')}
             ${btn(isEn() ? 'Go to Home' : 'กลับหน้าแรก', 'nav', 'home', 'full')}`
          : addFlow.step === 5
            ? `<p class="muted">${isEn() ? 'Check device power and 2.4GHz Wi-Fi, then try again.' : 'ตรวจสอบว่าอุปกรณ์เปิดอยู่และใช้ Wi-Fi 2.4GHz แล้วลองอีกครั้ง'}</p>${btn(t().retryBtn, 'pairRetry', '', 'primary full')}`
            : `<p class="muted">${isEn() ? 'Please wait…' : 'รอสักครู่…'}</p>`
      }
    </div>
  `;
}

function renderSettings() {
  const items = [
    ['homeName', isEn() ? 'Home Management' : 'จัดการบ้าน'],
    ['rooms', isEn() ? 'Room Management' : 'จัดการห้อง'],
    ['members', isEn() ? 'Members' : 'จัดการสมาชิก'],
    ['devices', isEn() ? 'Device Management' : 'จัดการอุปกรณ์'],
    ['prefs', isEn() ? 'Notification Settings' : 'การตั้งค่าการแจ้งเตือน'],
    ['language', isEn() ? 'Language (ไทย / EN)' : 'ภาษา (ไทย / English)'],
    ['display', isEn() ? 'Accessibility & Display' : 'การเข้าถึงและการแสดงผล'],
    ['serviceManage', TX_L('จัดการบริการ','Manage services')],
  ];

  return `<div class="settings-intro"><span class="settings-avatar">${I('home')}</span><div><h2>${esc(isEn()?S.homeNameEn:S.homeName)}</h2><p class="muted">${isEn()?'Manage your home':'จัดการบ้านและการตั้งค่า'}</p></div></div><div class="stack settings-list">${items
    .map(([k, label]) => btn(`<span class="setting-label"><span class="setting-icon">${I(({homeName:'home',rooms:'devices',members:'users',devices:'devices',prefs:'bell',language:'globe',display:'text',serviceManage:'service'})[k])}</span>${esc(label)}</span><span class="chevron">›</span>`, k === 'devices' ? 'nav' : k==='serviceManage'?'tx-hub-digital':'setting', k, 'listrow'))
    .join('')}</div>`;
}

function renderSettingSub() {
  if (settingSub === 'homeName') {
    return `
      <div class="card form">
        <label>${isEn() ? 'Home Name' : 'ชื่อบ้าน'}<input id="homeName" value="${esc(S.homeName)}"></label>
        ${btn(t().saveBtn, 'saveHome', '', 'primary full')}
      </div>
    `;
  }

  if (settingSub === 'rooms' || settingSub === 'members') {
    const arr = S[settingSub];
    return `
      <div class="stack">
        ${arr.map((n, idx) => `<div class="card row between"><span>${esc(n)}</span>${idx > 0 ? btn(isEn() ? 'Remove' : 'ลบ', 'removeItem', `${settingSub}:${idx}`, 'plain') : ''}</div>`).join('')}
        <div class="card form">
          <label>${settingSub === 'rooms' ? (isEn() ? 'New Room' : 'เพิ่มห้องใหม่') : (isEn() ? 'New Member' : 'เพิ่มสมาชิกจำลอง')}
            <input id="newItem" placeholder="${settingSub === 'rooms' ? (isEn() ? 'e.g. Garage' : 'เช่น โรงจอดรถ') : (isEn() ? 'e.g. Mom' : 'เช่น คุณแม่')}">
          </label>
          ${btn(isEn() ? 'Add' : 'เพิ่ม', 'addItem', settingSub, 'primary full')}
        </div>
      </div>
    `;
  }

  if (settingSub === 'prefs') {
    return `
      <div class="card stack">
        <p>${isEn() ? 'Simulated Alerts' : 'การแจ้งเตือนแบบจำลอง'}: <strong>${S.prefs.alerts ? (isEn() ? 'On' : 'เปิด') : (isEn() ? 'Off' : 'ปิด')}</strong></p>
        ${btn(S.prefs.alerts ? (isEn() ? 'Disable Alerts' : 'ปิดการแจ้งเตือน') : (isEn() ? 'Enable Alerts' : 'เปิดการแจ้งเตือน'), 'pref', 'alerts', 'primary full', `aria-pressed="${S.prefs.alerts}"`)}
      </div>
    `;
  }

  if (settingSub === 'display') {
    return `
      <div class="stack">
        ${btn(`${isEn() ? 'Theme' : 'ธีมสี'}: ${S.prefs.dark ? (isEn() ? 'Dark' : 'มืด') : (isEn() ? 'Light' : 'สว่าง')}`, 'pref', 'dark', S.prefs.dark ? 'active full' : 'full', `aria-pressed="${S.prefs.dark}"`)}
        ${btn(`${isEn() ? 'Text Size' : 'ขนาดตัวอักษร'}: ${S.prefs.large ? (isEn() ? 'Large' : 'ใหญ่') : (isEn() ? 'Standard' : 'ปกติ')}`, 'pref', 'large', S.prefs.large ? 'active full' : 'full', `aria-pressed="${S.prefs.large}"`)}
      </div>
    `;
  }

  return `
    <div class="card stack">
      <p class="muted">${isEn() ? 'App Language (Current: English)' : 'ภาษาของแอป (ปัจจุบัน: ไทย)'}</p>
      ${btn('ภาษาไทย (Thai)', 'language', 'th', S.prefs.language === 'th' ? 'active full' : 'full', `aria-pressed="${S.prefs.language === 'th'}"`)}
      ${btn('English', 'language', 'en', S.prefs.language === 'en' ? 'active full' : 'full', `aria-pressed="${S.prefs.language === 'en'}"`)}
    </div>
  `;
}

function render() {
  if (!feedback || feedback !== commandFeedbackMessage) commandFeedback = '';
  const mainEl = $('main');
  const prevScroll = mainEl ? mainEl.scrollTop : 0;
  const focusEl = document.activeElement;
  const focusState = app.contains(focusEl) && !modalLockId && !modalHomePicker
    ? (focusEl?.matches('button[data-a]')
        ? { kind: 'btn', action: focusEl.dataset.a, value: focusEl.dataset.v, currentRoute: route }
        : focusEl?.matches('input[data-bright]')
          ? { kind: 'bright', id: focusEl.dataset.bright, currentRoute: route }
          : focusEl?.id && focusEl?.matches('input, select')
            ? { kind: 'field', id: focusEl.id, currentRoute: route }
            : null)
    : null;
  document.documentElement.lang = S.prefs.language === 'en' ? 'en' : 'th';
  app.className = `phone route-${route}${S.prefs.dark ? ' dark' : ''}${S.prefs.large ? ' large' : ''}`;

  const views = {
    home: () => renderHome()+txCommercial(),
    services: txRenderHub,
    care: txRenderCare,
    digital: txRenderDigital,
    'service-confirm':txRenderConfirm,
    shop:txRenderShop,
    product:txRenderProduct,
    intent:txRenderIntent,
    devices: renderDevices,
    notifications: renderNotifications,
    settings: renderSettings,
    detail: renderDetail,
    live: renderLive,
    allcams: renderAllCams,
    add: renderAddPage,
    event: renderEventDetail,
    setting: renderSettingSub,
    automation: renderAutomation,
  };

  const body = (views[route] || renderHome)();
  const isRoot = ['home', 'devices', 'notifications', 'settings','services'].includes(route);
  const txTitles={services:TX_L('บริการและสินค้า','Services & products'),care:TX_L('บริการดูแลบ้าน','Care service'),digital:TX_L('บริการดิจิทัล','Digital service'),'service-confirm':TX_L('ยืนยันบริการ','Confirm service'),shop:TX_L('เลือกซื้อสินค้า','Shop products'),product:TX_L('รายละเอียดสินค้า','Product details'),intent:TX_L('ความสนใจสินค้า','Product interest')};
  const displayHome = isEn() ? S.homeNameEn || S.homeName : S.homeName;

  app.innerHTML = `
    <header>
      ${!isRoot ? btn(I('back'), 'back', '', 'plain', `aria-label="${isEn() ? 'Back' : 'ย้อนกลับ'}"`) : ''}
      <div class="headtext">
        ${
          route === 'home'
            ? `<div class="home-header-row"><img class="brand" src="assets/logo.png" alt="TrueX"><span class="brand-divider" aria-hidden="true"></span><h1 class="home-title">${btn(`<span class="home-title-text">${esc(displayHome)}</span><span class="home-caret" aria-hidden="true">▾</span>`, 'openHomePicker', '', 'home-switcher', `aria-haspopup="dialog" aria-label="${esc((isEn() ? 'Switch home: ' : 'เลือกบ้าน: ') + displayHome)}"`)}</h1></div>`
            : `<h1>${esc(txTitles[route] || t().titles[route] || '')}</h1>`
        }
      </div>
      ${route === 'home' ? btn(`${I('plus')} <span>${t().addBtn}</span>`, 'add', '', 'header-add', `aria-label="${t().addBtn}"`) : ''}
      ${route === 'devices' ? btn(I('plus'), 'add', '', 'header-add icon-only', `aria-label="${t().addBtn}"`) : ''}
    </header>
    <main>
      ${feedback && !commandFeedback ? `<div class="feedback">${esc(feedback)}</div>` : ''}
      ${txCritical() && ['services','care','digital','service-confirm','shop','product','intent'].includes(route)?'<div class="card tx-alert-entry"><strong>'+TX_L('มีเหตุสำคัญที่บ้าน','Important home event')+'</strong>'+btn(TX_L('ดูเหตุการณ์','View event'),'nav','notifications','secondary')+'</div>':''}
      ${body}
    </main>
    ${feedback && commandFeedback && commandFeedback !== 'pending' ? `<div class="command-notice ${commandFeedback}"><span>${esc(feedback)}</span><span class="row">${undoSnapshot ? btn(isEn() ? 'Undo' : 'เลิกทำ', 'undoAction', '', 'command-notice-close') : ''}${commandFeedback !== 'success' ? btn(isEn() ? 'Dismiss' : 'ปิด', 'dismissCommand', '', 'command-notice-close') : ''}</span></div>` : ''}
    <nav aria-label="${isEn() ? 'Main navigation' : 'เมนูหลัก'}">
      ${[
        ['home', t().nav.home, 'home'],
        ['devices', t().nav.devices, 'devices'],
        ['notifications', t().nav.notifications, 'bell'],
        ['services', TX_L('บริการ','Services'), 'service'],
        ['settings', t().nav.settings, 'settings'],
      ]
        .map(([r, label, ico]) => {
          const unread = r === 'notifications' ? unreadCount() : 0;
          const isActive = route === r || (r === 'services' && ['care','digital','service-confirm','shop','product','intent'].includes(route));
          const badge = unread ? `<span class="nav-badge" aria-hidden="true">${unread > 9 ? '9+' : unread}</span>` : '';
          const navAria = `${isActive ? 'aria-current="page" ' : ''}${unread ? `aria-label="${esc(label)} (${unread} ${isEn() ? 'unread' : 'ยังไม่อ่าน'})"` : ''}`;
          return btn(`${I(ico)}<span>${esc(label)}</span>${badge}`, 'nav', r, isActive ? 'active' : '', navAria.trim());
        })
        .join('')}
    </nav>
    ${
      modalLockId && getDev(modalLockId)
        ? `<div class="overlay" data-overlay="1">
            <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title" aria-describedby="dialog-desc">
              <h2 id="dialog-title">${isEn() ? 'Confirm Door Unlock?' : 'ยืนยันปลดล็อกประตู?'}</h2>
              <p id="dialog-desc">${esc(devName(getDev(modalLockId)))} ${isEn() ? 'will be unlocked in simulation.' : 'จะถูกปลดล็อกในระบบจำลอง'}</p>
              ${btn(isEn() ? 'Confirm Unlock' : 'ยืนยันปลดล็อก', 'confirmUnlock', modalLockId, 'primary full')}
              ${btn(isEn() ? 'Cancel' : 'ยกเลิก', 'cancelModal', '', 'full')}
            </div>
          </div>`
        : modalHomePicker
          ? `<div class="overlay" data-overlay="1">
              <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="home-dialog-title">
                <h2 id="home-dialog-title">${isEn() ? 'Select Home' : 'เลือกบ้าน'}</h2>
                <div class="stack">
                  ${S.homes.map((h) => {
                    const isCur = h.id === S.activeHomeId;
                    const hName = isEn() ? h.nameEn || h.name : h.name;
                    const count = isCur ? S.devices.length : h.devices.length;
                    return btn(
                      `<span><strong>${esc(hName)}</strong><br><small>${count} ${isEn() ? 'device(s)' : 'อุปกรณ์'}</small></span><span>${isCur ? '✓' : '›'}</span>`,
                      'selectHome',
                      h.id,
                      `listrow ${isCur ? 'active' : ''}`,
                      `aria-current="${isCur ? 'true' : 'false'}"`
                    );
                  }).join('')}
                </div>
                ${btn(isEn() ? 'Manage Home Name' : 'จัดการชื่อบ้าน', 'setting', 'homeName', 'secondary full')}
                ${btn(isEn() ? 'Close' : 'ปิด', 'cancelHomePicker', '', 'full')}
              </div>
            </div>`
          : ''
    }
  `;

  $('main').scrollTop = prevScroll;
  if ((modalLockId && getDev(modalLockId)) || modalHomePicker) app.querySelectorAll('header, main, nav, .command-notice').forEach(el => { el.inert = true; });
  else modalLockId = null;
  if (focusState && focusState.currentRoute === route && !modalLockId && !modalHomePicker) {
    let match = null;
    if (focusState.kind === 'btn') {
      match = [...app.querySelectorAll('button[data-a]')].find(el => el.dataset.a === focusState.action && el.dataset.v === focusState.value && !el.disabled);
    } else if (focusState.kind === 'bright') {
      match = app.querySelector(`input[data-bright="${focusState.id}"]:not(:disabled)`);
    } else if (focusState.kind === 'field') {
      match = app.querySelector(`#${focusState.id}:not(:disabled)`);
    }
    match?.focus({preventScroll:true});
  }
  if (feedback !== lastAnnouncedFeedback) {
    lastAnnouncedFeedback = feedback;
    feedbackLive.textContent = feedback;
  }
}

function cancelUnlockDialog() {
  const deviceId = modalLockId;
  modalLockId = null;
  render();
  [...app.querySelectorAll('button[data-a="lock"]')].find(el => el.dataset.v === deviceId)?.focus({preventScroll:true});
}

function closeHomePicker() {
  modalHomePicker = false;
  render();
  app.querySelector('[data-a="openHomePicker"]')?.focus({ preventScroll: true });
}

function showFeedback(message, kind = 'success', keepUndo = false) {
  if (!keepUndo) undoSnapshot = null;
  const version = ++commandFeedbackVersion;
  const currentGeneration = generation;
  feedback = message;
  commandFeedback = kind;
  commandFeedbackMessage = message;
  render();
  if (kind === 'success') setTimeout(() => {
    if (generation !== currentGeneration || version !== commandFeedbackVersion || commandFeedback !== 'success') return;
    commandFeedback = '';
    feedback = '';
    lastAnnouncedFeedback = '';
    feedbackLive.textContent = '';
    app.querySelector('.command-notice.success')?.remove();
  }, 3000);
}

function go(nextRoute, id = selectedId) {
  modalLockId = null;
  modalHomePicker = false;
  if (route !== nextRoute || selectedId !== id) historyStack.push({ route, selectedId, scroll:$('main')?.scrollTop||0, shopFilter:txShopFilter });
  route = nextRoute;
  selectedId = id;
  feedback = '';
  render();
  $('main').scrollTop = 0;
}

function goBack() {
  if (route === 'add' && addFlow.step === 2) {
    addFlow.step = 1;
    render();
    return;
  }
  if (route === 'add' && addFlow.step === 1) {
    addFlow.step = 0;
    render();
    return;
  }
  const prev = historyStack.pop();
  route = prev?.route || 'home';
  selectedId = prev?.selectedId || '';
  if(prev?.shopFilter)txShopFilter=prev.shopFilter;
  feedback = '';
  render();
  $('main').scrollTop = prev?.scroll || 0;
}

function consumeFailToggle() {
  const f = S.failNext;
  S.failNext = false;
  if ($('#fail')) $('#fail').checked = false;
  return f;
}

function runCommand(id, mutateFn) {
  const d = getDev(id);
  if (!d || !d.online || S.pendingId) return;
  const g = generation;
  const shouldFail = consumeFailToggle();
  const feedbackVersion = ++commandFeedbackVersion;
  commandFeedback = 'pending';
  S.pendingId = id;
  feedback = t().sending;
  commandFeedbackMessage = feedback;
  render();

  setTimeout(() => {
    if (g !== generation) return;
    S.pendingId = null;
    if (feedbackVersion !== commandFeedbackVersion) {
      if (!shouldFail) mutateFn(d);
      render();
      return;
    }
    if (shouldFail) {
      feedback = t().cmdFail;
      commandFeedback = 'error';
    } else {
      mutateFn(d);
      feedback = t().cmdOk;
      commandFeedback = 'success';
    }
    commandFeedbackMessage = feedback;
    render();
    if (!shouldFail) setTimeout(() => {
      if (g !== generation || feedbackVersion !== commandFeedbackVersion || commandFeedback !== 'success') return;
      commandFeedback = '';
      feedback = '';
      lastAnnouncedFeedback = '';
      feedbackLive.textContent = '';
      app.querySelector('.command-notice.success')?.remove();
    }, 3000);
  }, 350);
}

function runPair() {
  const g = generation;
  const shouldFail = consumeFailToggle();
  const req = addFlow;
  addFlow.step = 3;
  render();

  setTimeout(() => {
    if (g !== generation || addFlow !== req || route !== 'add') return;
    if (shouldFail) {
      addFlow.step = 5;
    } else {
      S.devices.push(
        mk('d' + S.nextId++, addFlow.type, addFlow.name, addFlow.name, addFlow.room, addFlow.room, {
          photo: 'living-room-feed.webp',
        })
      );
      addFlow.step = 4;
    }
    render();
    app.querySelector(addFlow.step === 4 ? '[data-a="nav"][data-v="devices"]' : '[data-a="pairRetry"]')?.focus({ preventScroll: true });
  }, 500);
}

app.addEventListener('click', (e) => {
  if (e.target.dataset.overlay) {
    if (modalHomePicker) closeHomePicker();
    else cancelUnlockDialog();
    return;
  }
  const b = e.target.closest('button[data-a]');
  if (!b || b.getAttribute('aria-disabled') === 'true') return;
  const act = b.dataset.a;
  const val = b.dataset.v;
  const d = getDev(val);
  if(act.startsWith('tx-')){txHandle(act,val);return;}

  switch (act) {
    case 'dismissCommand':
      commandFeedbackVersion++;
      commandFeedback = '';
      feedback = '';
      undoSnapshot = null;
      render();
      break;
    case 'undoAction':
      if (undoSnapshot?.kind === 'removeItem') {
        S[undoSnapshot.arrKey].splice(undoSnapshot.idx, 0, undoSnapshot.removed);
        undoSnapshot.moved.forEach(([devId, prevRoom, prevRoomEn]) => {
          const dev = getDev(devId);
          if (dev) { dev.room = prevRoom; dev.roomEn = prevRoomEn; }
        });
        undoSnapshot = null;
        showFeedback(isEn() ? 'Restored' : 'กู้คืนรายการแล้ว', 'success');
      } else if (undoSnapshot?.kind === 'cancelPlan') {
        const st = S.commerce?.services[undoSnapshot.id];
        if (st) { st.entitlement = undoSnapshot.prevEntitlement; st.version++; }
        undoSnapshot = null;
        showFeedback(isEn() ? 'Renewal kept' : 'คงการต่ออายุไว้แล้ว', 'success');
      }
      break;
    case 'nav':
      historyStack = [];
      route = val;
      feedback = '';
      if (val === 'notifications') filterNoti = 'ทั้งหมด';
      render();
      $('main').scrollTop = 0;
      break;
    case 'back':
      goBack();
      break;
    case 'add':
      addFlow = val ? { step: 2, type: val } : { step: 0 };
      go('add');
      break;
    case 'method':
      addFlow.method = val;
      addFlow.step = 1;
      render();
      break;
    case 'choose':
      addFlow.type = val;
      addFlow.name = t().types[val];
      addFlow.step = 2;
      render();
      break;
    case 'pair':
      addFlow.name = $('#addname').value.trim() || t().types[addFlow.type];
      addFlow.room = $('#addroom').value;
      runPair();
      break;
    case 'pairRetry':
      runPair();
      break;
    case 'room':
      filterRoom = val;
      render();
      break;
    case 'type':
      filterType = val;
      render();
      break;
    case 'toggle':
      runCommand(val, (x) => {
        x.on = !x.on;
      });
      break;
    case 'lock':
      if (!d || !d.online || S.pendingId) return;
      if (d.locked) {
        modalLockId = val;
        render();
        $('.dialog [data-a="cancelModal"]')?.focus();
      } else {
        runCommand(val, (x) => {
          x.locked = true;
        });
      }
      break;
    case 'confirmUnlock':
      modalLockId = null;
      runCommand(val, (x) => {
        x.locked = false;
        addEvent(x, 'ปลดล็อกประตูหน้าบ้าน', 'Door unlocked', false);
      });
      [...app.querySelectorAll('button[data-a="lock"]')].find(el => el.dataset.v === val)?.focus({preventScroll:true});
      break;
    case 'cancelModal':
      cancelUnlockDialog();
      break;
    case 'openHomePicker':
      modalHomePicker = true;
      render();
      app.querySelector('.dialog [data-a="selectHome"]')?.focus();
      break;
    case 'cancelHomePicker':
      closeHomePicker();
      break;
    case 'selectHome': {
      const targetHome = S.homes.find((h) => h.id === val);
      if (targetHome && targetHome.id !== S.activeHomeId) {
        const curHome = S.homes.find((h) => h.id === S.activeHomeId);
        if (curHome) {
          curHome.name = S.homeName;
          curHome.nameEn = S.homeNameEn;
          curHome.devices = S.devices;
          curHome.events = S.events;
        }
        generation++;
        S.pendingId = null;
        S.activeHomeId = targetHome.id;
        S.homeName = targetHome.name;
        S.homeNameEn = targetHome.nameEn;
        S.devices = targetHome.devices;
        S.events = targetHome.events || [];
        S.commerce.context = targetHome.id;
        S.commerce.version++;
        txOfferSnapshot = null;
        selectedId = '';
        modalHomePicker = false;
        showFeedback(isEn() ? `Switched to "${targetHome.nameEn || targetHome.name}"` : `สลับไปยัง "${targetHome.name}" แล้ว`, 'success');
      } else {
        closeHomePicker();
      }
      break;
    }
    case 'detail':
      if (d) go(d.type === 'camera' ? 'live' : 'detail', val);
      break;
    case 'live':
      S.liveSession = { sound: false, talk: false, zoom: 1 };
      go('live', val);
      break;
    case 'allcams':
      go('allcams');
      break;
    case 'automation':
      go('automation');
      break;
    case 'runScene': {
      const sc = S.scenes.find((x) => x.id === val);
      if (sc) {
        if (S.pendingId || consumeFailToggle()) {showFeedback(t().cmdFail, 'error');break;}
        sc.active = true;
        if (sc.id === 'sc1') {
          S.devices.forEach((dev) => {
            if (dev.online && (dev.type === 'bulb' || dev.type === 'plug')) dev.on = false;
            if (dev.online && dev.type === 'lock') dev.locked = true;
          });
        } else if (sc.id === 'sc2') {
          S.devices.forEach((dev) => {
            if (dev.online && dev.type === 'bulb') dev.on = false;
          });
        }
        const partial = S.devices.some(x=>!x.online&&['bulb','plug','lock'].includes(x.type));
        showFeedback(partial ? (isEn()?'Completed for online devices · Offline devices unchanged':'สั่งงานอุปกรณ์ออนไลน์แล้ว · อุปกรณ์ออฟไลน์ไม่เปลี่ยนสถานะ') : t().cmdOk, partial ? 'warning' : 'success');
      }
      break;
    }
    case 'switch': {
      const list = cams();
      const idx = list.findIndex((x) => x.id === currentCam()?.id);
      selectedId = list[(idx + 1) % list.length]?.id || '';
      S.liveSession = { sound: false, talk: false, zoom: 1 };
      render();
      break;
    }
    case 'sound':
      S.liveSession.sound = !S.liveSession.sound;
      render();
      break;
    case 'talk':
      S.liveSession.talk = !S.liveSession.talk;
      render();
      break;
    case 'zoom':
      S.liveSession.zoom = S.liveSession.zoom === 3 ? 1 : S.liveSession.zoom + 1;
      render();
      break;
    case 'retry':
      if (consumeFailToggle()) {
        showFeedback(t().cmdFail, 'error');
      } else {
        S.loading = false;
        if (d) d.online = true;
        else S.devices.forEach((x) => { x.online = true; });
        showFeedback(isEn() ? 'Status updated' : 'อัปเดตสถานะแล้ว', 'success');
      }
      break;
    case 'deviceevents':
      filterNoti = val;
      go('notifications');
      break;
    case 'nf':
      filterNoti = val;
      render();
      break;
    case 'readAll':
      S.events.forEach((x) => { x.read = true; });
      render();
      break;
    case 'event': {
      const ev = S.events.find((x) => x.id === val);
      if (ev) {
        ev.read = true;
        go('event', val);
      }
      break;
    }
    case 'saveDevice':
      if (d) {
        const nextName = $('#devname').value.trim();
        if (!nextName) {
          showFeedback(isEn() ? 'Please enter a device name' : 'กรุณากรอกชื่ออุปกรณ์', 'error');
          if ($('#devname')) { $('#devname').value = ''; $('#devname').focus({ preventScroll: true }); }
          break;
        }
        d.name = nextName;
        d.nameEn = d.name;
        d.room = $('#devroom').value;
        d.roomEn = d.room;
        showFeedback(t().cmdOk, 'success');
      }
      break;
    case 'setting':
      settingSub = val;
      go('setting');
      break;
    case 'saveHome': {
      const nextHome = $('#homeName').value.trim();
      if (!nextHome) {
        showFeedback(isEn() ? 'Please enter a home name' : 'กรุณากรอกชื่อบ้าน', 'error');
        if ($('#homeName')) { $('#homeName').value = ''; $('#homeName').focus({ preventScroll: true }); }
        break;
      }
      S.homeName = nextHome;
      S.homeNameEn = S.homeName;
      const curHome = S.homes.find((h) => h.id === S.activeHomeId);
      if (curHome) { curHome.name = S.homeName; curHome.nameEn = S.homeNameEn; }
      showFeedback(t().cmdOk, 'success');
      break;
    }
    case 'addItem': {
      const n = $('#newItem').value.trim();
      if (!n) {
        showFeedback(isEn() ? 'Please enter a name before adding' : 'กรุณากรอกชื่อก่อนเพิ่ม', 'error');
        $('#newItem')?.focus({ preventScroll: true });
        break;
      }
      if (S[val].includes(n)) {
        showFeedback(isEn() ? 'Item already exists' : 'มีรายการนี้อยู่แล้ว', 'warning');
        $('#newItem')?.focus({ preventScroll: true });
        break;
      }
      S[val].push(n);
      showFeedback(t().cmdOk, 'success');
      $('#newItem')?.focus({ preventScroll: true });
      break;
    }
    case 'removeItem': {
      const [arrKey, idxStr] = val.split(':');
      const idx = Number(idxStr);
      if (S[arrKey] && idx > 0) {
        const removed = S[arrKey][idx];
        const moved = arrKey === 'rooms' ? S.devices.filter(x => x.room === removed).map(x => [x.id, x.room, x.roomEn]) : [];
        S[arrKey].splice(idx, 1);
        if (arrKey === 'rooms') {
          const fallback = S.rooms[0];
          S.devices.filter(x => x.room === removed).forEach(x => { x.room = fallback; x.roomEn = fallback; });
          if (filterRoom === removed) filterRoom = 'ทั้งหมด';
        }
        undoSnapshot = { kind: 'removeItem', arrKey, idx, removed, moved };
        showFeedback(isEn() ? `Removed "${removed}"` : `ลบ "${removed}" แล้ว`, 'warning', true);
      } else {
        render();
      }
      const remBtns = [...app.querySelectorAll('button[data-a="removeItem"]')];
      (remBtns[Math.min(idx - 1, remBtns.length - 1)] || $('#newItem'))?.focus({ preventScroll: true });
      break;
    }
    case 'pref':
      S.prefs[val] = !S.prefs[val];
      syncLabControls();
      render();
      break;
    case 'language':
      S.prefs.language = val;
      syncLabControls();
      render();
      break;
  }
});

app.addEventListener('change', (e) => {
  if (e.target.dataset.bright) {
    const dev = getDev(e.target.dataset.bright);
    if (S.pendingId) {
      if (dev) e.target.value = dev.brightness;
      return;
    }
    const n = Number(e.target.value);
    runCommand(e.target.dataset.bright, (x) => {
      x.brightness = n;
    });
  }
});

app.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || !e.target.matches('input:not([type="range"]):not([type="checkbox"])')) return;
  const submitMap = { devname: 'saveDevice', homeName: 'saveHome', newItem: 'addItem', addname: 'pair' };
  const act = submitMap[e.target.id];
  if (!act) return;
  e.preventDefault();
  app.querySelector(`button[data-a="${act}"]`)?.click();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && (modalLockId || modalHomePicker)) {
    e.preventDefault();
    if (modalHomePicker) closeHomePicker();
    else cancelUnlockDialog();
  } else if (e.key === 'Tab' && (modalLockId || modalHomePicker)) {
    const items = [...app.querySelectorAll('.dialog button:not(:disabled)')];
    if (!items.length) { e.preventDefault(); return; }
    const first = items[0], last = items[items.length - 1];
    if (!app.querySelector('.dialog')?.contains(document.activeElement)) {
      e.preventDefault(); (e.shiftKey ? last : first).focus();
    } else if (e.shiftKey && document.activeElement === first) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  }
});

function syncLabControls() {
  const presetEl = $('#preset');
  if (presetEl) {
    const cur = presetEl.value || 'mixed';
    presetEl.innerHTML = Object.entries(t().presets)
      .map(([k, label]) => `<option value="${k}">${esc(label)}</option>`)
      .join('');
    presetEl.value = cur;
  }
  if ($('#labLang')) $('#labLang').textContent = S?.prefs?.language === 'en' ? 'Lang: EN' : 'ภาษา: ไทย';
  if ($('#labDark')) $('#labDark').textContent = S?.prefs?.dark ? 'ธีม: มืด' : 'ธีม: สว่าง';
  if ($('#labLarge')) $('#labLarge').textContent = S?.prefs?.large ? 'อักษร: ใหญ่' : 'อักษร: ปกติ';
  txSyncLab();
}

// Prototype Lab bindings (outside phone frame)
if ($('#preset')) {
  $('#preset').innerHTML = Object.entries(DICT.th.presets)
    .map(([k, label]) => `<option value="${k}">${esc(label)}</option>`)
    .join('');
  $('#preset').value = 'mixed';
  $('#preset').onchange = (e) => reset(e.target.value);
}
if ($('#fail')) $('#fail').onchange = (e) => { S.failNext = e.target.checked; };
if ($('#trigger')) {
  $('#trigger').onclick = () => {
    const d = S.devices.find((x) => x.type === 'smoke' || x.type === 'leak');
    if (d) {
      d.triggered = true;
      addEvent(
        d,
        d.type === 'smoke' ? 'ตรวจพบควันผิดปกติ' : 'ตรวจพบน้ำรั่ว',
        d.type === 'smoke' ? 'Smoke detected' : 'Water leak detected',
        true
      );
      render();
    }
  };
}
if ($('#camDetect')) {
  $('#camDetect').onchange = (e) => {
    const kind = e.target.value;
    e.target.value = '';
    const c = cams()[0];
    if (!kind || !c) return;
    S.devices.forEach((d) => {
      d.triggered = false;
      d.camAlert = '';
      d.camWarn = '';
    });
    c.online = true;
    if (kind === 'fire') {
      c.triggered = true;
      c.camAlert = 'fire';
      addEvent(c, 'กล้องตรวจพบไฟไหม้', 'Fire detected by camera', true);
    } else if (kind === 'tamper') {
      c.triggered = true;
      c.camAlert = 'tamper';
      addEvent(c, 'ตรวจพบการบดบัง/กรีดขวางกล้อง', 'Camera view obstructed', true);
    } else if (kind === 'stranger') {
      c.camWarn = 'stranger';
      addEvent(c, 'พบคนแปลกหน้าในพื้นที่ต้องห้าม', 'Stranger in restricted zone', false, 'warning');
    } else if (kind === 'object') {
      addEvent(c, 'ตรวจพบวัตถุ/วัสดุ', 'Object detected', false);
    } else if (kind === 'vehicle') {
      addEvent(c, 'ตรวจพบยานพาหนะ', 'Vehicle detected', false);
    }
    render();
  };
}
if ($('#dropCam')) {
  $('#dropCam').onclick = () => {
    const c = cams()[0];
    if (c) {
      c.online = false;
      render();
    }
  };
}
if ($('#recover')) {
  $('#recover').onclick = () => {
    S.loading = false;
    S.devices.forEach((d) => {
      d.online = true;
      d.triggered = false;
      d.camAlert = '';
      d.camWarn = '';
    });
    render();
  };
}
if ($('#labLang')) {
  $('#labLang').onclick = () => {
    S.prefs.language = S.prefs.language === 'th' ? 'en' : 'th';
    syncLabControls();
    render();
  };
}
if ($('#labDark')) {
  $('#labDark').onclick = () => {
    S.prefs.dark = !S.prefs.dark;
    syncLabControls();
    render();
  };
}
if ($('#labLarge')) {
  $('#labLarge').onclick = () => {
    S.prefs.large = !S.prefs.large;
    syncLabControls();
    render();
  };
}

reset('mixed');
