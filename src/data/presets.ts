import {
  AndroidVersionOption,
  CustomAppDefinition,
  DeviceProfile,
  GpsLocation,
  MobileAppMeta,
  NoteItem,
  PhoneSettings,
  WalletTx,
  WallpaperOption,
} from '../types/emulator';
import wallpaperCoastalDusk from '../assets/images/wallpaper_coastal_dusk_1798738346898.jpg';
import wallpaperKilimanjaroMist from '../assets/images/wallpaper_kilimanjaro_mist_1798738347393.jpg';
import wallpaperGeometricSlate from '../assets/images/wallpaper_geometric_slate_1798738349124.jpg';

export const ANDROID_VERSIONS: AndroidVersionOption[] = [
  {
    id: 'android-11',
    major: 11,
    label: 'Android 11',
    apiLevel: 30,
    codename: 'Red Velvet Cake',
    style: 'classic',
    notes: 'Baseline release supporting API 30+ apps',
  },
  {
    id: 'android-12',
    major: 12,
    label: 'Android 12',
    apiLevel: 31,
    codename: 'Snow Cone',
    style: 'material-you',
    notes: 'Material You design and rounded quick controls',
  },
  {
    id: 'android-13',
    major: 13,
    label: 'Android 13',
    apiLevel: 33,
    codename: 'Tiramisu',
    style: 'material-you',
    notes: 'Enhanced permissions and themed icons',
  },
  {
    id: 'android-14',
    major: 14,
    label: 'Android 14',
    apiLevel: 34,
    codename: 'Upside Down Cake',
    style: 'modern',
    notes: 'Improved battery efficiency and font scaling',
  },
  {
    id: 'android-15',
    major: 15,
    label: 'Android 15',
    apiLevel: 35,
    codename: 'Vanilla Ice Cream',
    style: 'modern',
    notes: 'Faster performance and large-screen multitasking',
  },
  {
    id: 'android-16',
    major: 16,
    label: 'Android 16',
    apiLevel: 36,
    codename: 'Baklava',
    style: 'modern',
    notes: 'Latest Android release with API 36',
  },
];

export const WINDOWS_COMPAT_LIST = [
  {
    os: 'Windows 11',
    browser: 'Edge / Chrome / Brave (PWA)',
    apkTool: 'scrcpy · Android Studio · WSA',
    mirror: 'USB / Wi-Fi / Fullscreen Cast',
    status: 'Fully supported',
  },
  {
    os: 'Windows 10',
    browser: 'Edge / Chrome / Brave (PWA)',
    apkTool: 'scrcpy · Android Studio · BlueStacks',
    mirror: 'USB / Wi-Fi / Fullscreen Cast',
    status: 'Fully supported',
  },
  {
    os: 'Windows 8 / 8.1',
    browser: 'Chrome 109 / Firefox ESR / Supermium',
    apkTool: 'scrcpy (v1.25–v2.x) · BlueStacks 5',
    mirror: 'USB Mirror / Fullscreen View',
    status: 'Supported (compatible browser)',
  },
  {
    os: 'Windows 7 (64-bit)',
    browser: 'Chrome 109 / Supermium / Firefox ESR',
    apkTool: 'scrcpy (Windows 7 build) · NoxPlayer',
    mirror: 'USB Mirror / Fullscreen View',
    status: 'Supported (compatible browser)',
  },
];

export const WALLPAPERS: WallpaperOption[] = [
  {
    id: 'coastal-dusk',
    label: 'Coastal Dusk',
    subtitle: 'Indian Ocean Horizon',
    src: wallpaperCoastalDusk,
    fallbackGradient: 'linear-gradient(180deg, #1E293B 0%, #334155 45%, #B47864 62%, #0F2F3A 100%)',
  },
  {
    id: 'kilimanjaro-mist',
    label: 'Kilimanjaro Dawn',
    subtitle: 'Highland Mist',
    src: wallpaperKilimanjaroMist,
    fallbackGradient: 'linear-gradient(180deg, #475569 0%, #CBD5E1 48%, #0F172A 62%, #1E293B 100%)',
  },
  {
    id: 'geometric-slate',
    label: 'Geometric Slate',
    subtitle: 'Dark Ribbon Curves',
    src: wallpaperGeometricSlate,
    fallbackGradient: 'linear-gradient(135deg, #111827 0%, #1F2937 50%, #0F766E 100%)',
  },
];

export const DEVICE_PROFILES: DeviceProfile[] = [
  {
    id: 'pixel-9-pro',
    name: 'Pixel 9 Pro',
    os: 'android',
    width: 390,
    height: 820,
    dpr: 3,
    radius: 42,
    bezel: 11,
    notch: 'punch-hole',
    osVersion: 'Android 15',
    chip: 'Tensor G4',
    ram: '16 GB',
  },
  {
    id: 'galaxy-s24',
    name: 'Galaxy S24',
    os: 'android',
    width: 368,
    height: 790,
    dpr: 3,
    radius: 30,
    bezel: 9,
    notch: 'punch-hole',
    osVersion: 'Android 15',
    chip: 'Exynos 2400',
    ram: '8 GB',
  },
  {
    id: 'iphone-16-pro',
    name: 'iPhone 16 Pro',
    os: 'ios',
    width: 393,
    height: 830,
    dpr: 3,
    radius: 48,
    bezel: 11,
    notch: 'dynamic-island',
    osVersion: 'iOS 18',
    chip: 'A18 Pro',
    ram: '8 GB',
  },
  {
    id: 'galaxy-tab',
    name: 'Galaxy Tab S9',
    os: 'android',
    width: 660,
    height: 820,
    dpr: 2,
    radius: 26,
    bezel: 14,
    notch: 'tablet',
    osVersion: 'Android 14',
    chip: 'Snapdragon 8 Gen 2',
    ram: '12 GB',
  },
];

export const GPS_LOCATIONS: GpsLocation[] = [
  {
    id: 'dar',
    name: 'Dar es Salaam',
    country: 'Tanzania',
    lat: -6.7924,
    lng: 39.2083,
    timezone: 'Africa/Dar_es_Salaam',
    tempC: 30,
    condition: 'Partly sunny',
    humidity: 72,
    windKmh: 16,
    uvIndex: 8,
  },
  {
    id: 'zanzibar',
    name: 'Zanzibar',
    country: 'Tanzania',
    lat: -6.1659,
    lng: 39.2026,
    timezone: 'Africa/Dar_es_Salaam',
    tempC: 29,
    condition: 'Ocean breeze',
    humidity: 78,
    windKmh: 21,
    uvIndex: 9,
  },
  {
    id: 'arusha',
    name: 'Arusha',
    country: 'Tanzania',
    lat: -3.3869,
    lng: 36.683,
    timezone: 'Africa/Dar_es_Salaam',
    tempC: 21,
    condition: 'Clear highland air',
    humidity: 58,
    windKmh: 11,
    uvIndex: 6,
  },
  {
    id: 'nairobi',
    name: 'Nairobi',
    country: 'Kenya',
    lat: -1.2921,
    lng: 36.8219,
    timezone: 'Africa/Nairobi',
    tempC: 22,
    condition: 'Light clouds',
    humidity: 60,
    windKmh: 14,
    uvIndex: 7,
  },
  {
    id: 'mombasa',
    name: 'Mombasa',
    country: 'Kenya',
    lat: -4.0435,
    lng: 39.6682,
    timezone: 'Africa/Nairobi',
    tempC: 31,
    condition: 'Warm coastal sun',
    humidity: 75,
    windKmh: 19,
    uvIndex: 9,
  },
  {
    id: 'london',
    name: 'London',
    country: 'UK',
    lat: 51.5072,
    lng: -0.1276,
    timezone: 'Europe/London',
    tempC: 11,
    condition: 'Light drizzle',
    humidity: 81,
    windKmh: 22,
    uvIndex: 2,
  },
];

export const DEFAULT_PHONE_SETTINGS: PhoneSettings = {
  wifi: true,
  airplaneMode: false,
  bluetooth: true,
  silent: false,
  charging: false,
  battery: 84,
  brightness: 100,
  volume: 65,
  phoneDarkMode: false,
  wallpaperId: 'coastal-dusk',
  fontScale: 'normal',
  showTouchCursor: true,
};

export const BUILT_IN_APPS: MobileAppMeta[] = [
  {
    id: 'calculator',
    name: 'Calculator',
    category: 'Utilities',
    description: 'Fast calculator with calculation history.',
    accentColor: '#0F766E',
    isBuiltIn: true,
    iconName: 'Calculator',
  },
  {
    id: 'notes',
    name: 'Notes',
    category: 'Productivity',
    description: 'Write, pin, search, and save notes locally.',
    accentColor: '#D97706',
    isBuiltIn: true,
    iconName: 'NotebookPen',
  },
  {
    id: 'clock',
    name: 'Clock',
    category: 'Utilities',
    description: 'World clock, stopwatch with laps, and timer.',
    accentColor: '#334155',
    isBuiltIn: true,
    iconName: 'Clock',
  },
  {
    id: 'weather',
    name: 'Weather',
    category: 'Info',
    description: 'Forecast synced to the virtual GPS location.',
    accentColor: '#0284C7',
    isBuiltIn: true,
    iconName: 'CloudSun',
  },
  {
    id: 'wallet',
    name: 'Wallet',
    category: 'Finance',
    description: 'Track income, expenses, and balance locally.',
    accentColor: '#15803D',
    isBuiltIn: true,
    iconName: 'Wallet',
  },
  {
    id: 'game2048',
    name: '2048 Game',
    category: 'Games',
    description: 'Play with arrow keys, touch swipe, or D-pad.',
    accentColor: '#C2410C',
    isBuiltIn: true,
    iconName: 'Gamepad2',
  },
  {
    id: 'music',
    name: 'Music',
    category: 'Media',
    description: 'Live Web Audio ambient loop player.',
    accentColor: '#7C3AED',
    isBuiltIn: true,
    docked: true,
    iconName: 'Music2',
  },
  {
    id: 'camera',
    name: 'Camera',
    category: 'Media',
    description: 'Webcam preview and studio filter snapshots.',
    accentColor: '#0F172A',
    isBuiltIn: true,
    docked: true,
    iconName: 'Camera',
  },
  {
    id: 'browser',
    name: 'Browser',
    category: 'Web',
    description: 'Preview websites and mobile web apps.',
    accentColor: '#2563EB',
    isBuiltIn: true,
    docked: true,
    iconName: 'Globe',
  },
  {
    id: 'settings',
    name: 'Settings',
    category: 'System',
    description: 'Theme, wallpaper, network, and OS version.',
    accentColor: '#475569',
    isBuiltIn: true,
    docked: true,
    iconName: 'Settings',
  },
];

export const INITIAL_NOTES: NoteItem[] = [
  {
    id: 'note-1',
    title: 'Weekly Plan',
    body: 'Test the new mobile layout on Android 12 and Android 15.\nCapture screenshots and test Mirror Projection.',
    updatedAt: 'Today, 09:15',
    pinned: true,
    tag: 'Work',
  },
  {
    id: 'note-2',
    title: 'Checklist',
    body: '• Install Msakuzi Run APK in Windows on laptop\n• Test offline mode with Wi-Fi disabled\n• Export backup JSON',
    updatedAt: 'Yesterday, 18:40',
    pinned: false,
    tag: 'Personal',
  },
];

export const INITIAL_WALLET_TX: WalletTx[] = [
  {
    id: 'tx-1',
    title: 'Client web app payment',
    category: 'Income',
    amount: 450000,
    type: 'in',
    createdAt: '29 Dec, 14:20',
  },
  {
    id: 'tx-2',
    title: 'Monthly internet bundle',
    category: 'Bills',
    amount: 35000,
    type: 'out',
    createdAt: '30 Dec, 10:05',
  },
  {
    id: 'tx-3',
    title: 'City transport',
    category: 'Transport',
    amount: 18500,
    type: 'out',
    createdAt: '30 Dec, 16:45',
  },
  {
    id: 'tx-4',
    title: 'Lunch',
    category: 'Food',
    amount: 12000,
    type: 'out',
    createdAt: '31 Dec, 08:30',
  },
];

export const DEFAULT_CUSTOM_APPS: CustomAppDefinition[] = [
  {
    id: 'custom-wiki',
    name: 'Wikipedia',
    category: 'Reference',
    mode: 'url',
    url: 'https://en.m.wikipedia.org/wiki/Main_Page',
    accentColor: '#334155',
    description: 'Browse Wikipedia directly inside the mobile viewport.',
    createdAt: '31 Dec 2026',
  },
];

export const HTML_APP_TEMPLATES: Record<string, { label: string; name: string; color: string; code: string }> = {
  todo: {
    label: 'To-Do List',
    name: 'My Tasks',
    color: '#0F766E',
    code: `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<style>
  body { margin:0; font-family: system-ui, sans-serif; background:#f8fafc; color:#0f172a; padding:18px; }
  h1 { font-size:22px; margin:0 0 12px; }
  .row { display:flex; gap:8px; margin-bottom:14px; }
  input { flex:1; padding:11px 12px; border:1px solid #cbd5e1; border-radius:10px; font-size:14px; }
  button.add { background:#0f766e; color:#fff; border:none; border-radius:10px; padding:0 16px; font-weight:600; cursor:pointer; }
  ul { list-style:none; padding:0; margin:0; display:flex; flex-direction:column; gap:8px; }
  li { background:#fff; border:1px solid #e2e8f0; border-radius:12px; padding:12px; display:flex; justify-content:space-between; align-items:center; font-size:14px; }
  li.done span { text-decoration:line-through; color:#94a3b8; }
  .del { background:transparent; border:none; color:#dc2626; cursor:pointer; font-size:13px; }
</style>
</head>
<body>
  <h1>My Tasks Today</h1>
  <div class="row">
    <input id="inp" placeholder="Add a new task..." />
    <button class="add" onclick="addTask()">Add</button>
  </div>
  <ul id="list"></ul>
  <script>
    const tasks = [
      { text: 'Test app on Android 12 viewport', done: true },
      { text: 'Export local backup', done: false }
    ];
    function render() {
      const ul = document.getElementById('list');
      ul.innerHTML = '';
      tasks.forEach((t, i) => {
        const li = document.createElement('li');
        if (t.done) li.className = 'done';
        const sp = document.createElement('span');
        sp.textContent = t.text;
        sp.style.cursor = 'pointer';
        sp.onclick = () => { tasks[i].done = !tasks[i].done; render(); };
        const del = document.createElement('button');
        del.className = 'del';
        del.textContent = 'Delete';
        del.onclick = () => { tasks.splice(i, 1); render(); };
        li.appendChild(sp);
        li.appendChild(del);
        ul.appendChild(li);
      });
    }
    function addTask() {
      const el = document.getElementById('inp');
      if (!el.value.trim()) return;
      tasks.unshift({ text: el.value.trim(), done: false });
      el.value = '';
      render();
    }
    render();
  </script>
</body>
</html>`,
  },
  converter: {
    label: 'Currency Converter',
    name: 'FX Quick',
    color: '#1D4ED8',
    code: `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<style>
  body { margin:0; font-family: system-ui, sans-serif; background:#0f172a; color:#f8fafc; padding:22px; }
  h1 { font-size:21px; margin:0 0 6px; }
  p { font-size:13px; color:#94a3b8; margin:0 0 18px; }
  label { display:block; font-size:12px; color:#cbd5e1; margin-bottom:6px; }
  input, select { width:100%; box-sizing:border-box; padding:12px; border-radius:10px; border:1px solid #334155; background:#1e293b; color:#fff; font-size:15px; margin-bottom:14px; }
  .card { background:#1e293b; border:1px solid #334155; border-radius:14px; padding:16px; margin-top:8px; }
  .row { display:flex; justify-content:space-between; padding:8px 0; border-bottom:1px solid #334155; font-size:14px; }
  .row:last-child { border-bottom:none; }
</style>
</head>
<body>
  <h1>FX Quick</h1>
  <p>Offline estimate (sample exchange rates)</p>
  <label>Amount</label>
  <input id="amt" type="number" value="100" oninput="calc()" />
  <label>From</label>
  <select id="cur" onchange="calc()">
    <option value="USD">USD — US Dollar</option>
    <option value="TZS">TZS — Tanzanian Shilling</option>
    <option value="KES">KES — Kenyan Shilling</option>
    <option value="EUR">EUR — Euro</option>
  </select>
  <div class="card" id="out"></div>
  <script>
    const rates = { USD: 1, TZS: 2650, KES: 129, EUR: 0.92 };
    function calc() {
      const amt = parseFloat(document.getElementById('amt').value) || 0;
      const from = document.getElementById('cur').value;
      const inUsd = amt / rates[from];
      const out = document.getElementById('out');
      out.innerHTML = Object.keys(rates).filter(k => k !== from).map(k =>
        '<div class="row"><span>' + k + '</span><strong>' + (inUsd * rates[k]).toLocaleString(undefined, { maximumFractionDigits: 2 }) + '</strong></div>'
      ).join('');
    }
    calc();
  </script>
</body>
</html>`,
  },
  counter: {
    label: 'Tap Counter',
    name: 'Counter',
    color: '#7C3AED',
    code: `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<style>
  body { margin:0; font-family: system-ui, sans-serif; background:#f5f3ff; color:#1e1b4b; height:100vh; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:20px; box-sizing:border-box; }
  .num { font-size:72px; font-weight:700; margin:12px 0 28px; font-variant-numeric: tabular-nums; }
  button.big { width:180px; height:180px; border-radius:999px; border:none; background:#6d28d9; color:#fff; font-size:20px; font-weight:600; cursor:pointer; }
  button.big:active { transform:scale(0.96); }
  .reset { margin-top:24px; background:transparent; border:1px solid #c4b5fd; color:#5b21b6; padding:10px 20px; border-radius:10px; font-size:14px; cursor:pointer; }
</style>
</head>
<body>
  <div style="font-size:14px;color:#5b21b6;">Current Count</div>
  <div class="num" id="n">0</div>
  <button class="big" onclick="inc()">Tap +1</button>
  <button class="reset" onclick="reset()">Reset</button>
  <script>
    let c = 0;
    function inc() { c++; document.getElementById('n').textContent = c; }
    function reset() { c = 0; document.getElementById('n').textContent = 0; }
  </script>
</body>
</html>`,
  },
};

export const DESKTOP_APK_GUIDES = [
  {
    id: 'scrcpy',
    title: 'scrcpy (Fastest & Lightweight)',
    platform: 'Windows 7–11 · macOS · Linux',
    summary: 'Mirror and control a real Android 11–16 phone on your laptop with ultra-low latency over USB or Wi-Fi.',
    steps: [
      'Enable Developer Options and USB Debugging on your Android phone.',
      'Connect the phone to your laptop via USB cable (or Wi-Fi ADB).',
      'Install scrcpy and run the command below in Terminal or CMD.',
    ],
    command: 'winget install Genymobile.scrcpy && scrcpy',
  },
  {
    id: 'android-studio',
    title: 'Android Studio Emulator',
    platform: 'Windows 10/11 · macOS · Linux',
    summary: 'Official Google emulator for installing and running native .apk binaries on Android 11 through 16 virtual devices.',
    steps: [
      'Download and install Android Studio, then open Device Manager.',
      'Create a virtual device (Android 11, 12, 13, 14, 15, or 16) and launch it.',
      'Drag and drop your .apk file onto the emulator window or run adb install.',
    ],
    command: 'adb install -r your-app.apk',
  },
  {
    id: 'waydroid',
    title: 'Waydroid (Linux Desktop)',
    platform: 'Linux (Wayland)',
    summary: 'Runs a full containerized Android system on Linux desktops with near-native performance.',
    steps: [
      'Install Waydroid via your Linux distribution package manager.',
      'Start the Waydroid service and launch a session.',
      'Install any APK directly from the terminal.',
    ],
    command: 'waydroid app install your-app.apk',
  },
];
