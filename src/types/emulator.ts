export type WorkbenchTab = 'emulator' | 'mirror' | 'apps' | 'apk' | 'settings';

export type DeviceOs = 'android' | 'ios';

export interface AndroidVersionOption {
  id: string;
  major: number;
  label: string;
  apiLevel: number;
  codename: string;
  style: 'classic' | 'material-you' | 'modern';
  notes: string;
}

export type FrameFinish = 'titanium-black' | 'natural-silver' | 'deep-slate';

export type Orientation = 'portrait' | 'landscape';

export type BuiltInAppId =
  | 'calculator'
  | 'notes'
  | 'clock'
  | 'weather'
  | 'wallet'
  | 'game2048'
  | 'music'
  | 'camera'
  | 'browser'
  | 'settings';

export interface DeviceProfile {
  id: string;
  name: string;
  os: DeviceOs;
  width: number;
  height: number;
  dpr: number;
  radius: number;
  bezel: number;
  notch: 'punch-hole' | 'dynamic-island' | 'tablet';
  osVersion: string;
  chip: string;
  ram: string;
}

export interface WallpaperOption {
  id: string;
  label: string;
  subtitle: string;
  src: string;
  fallbackGradient: string;
}

export interface GpsLocation {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  timezone: string;
  tempC: number;
  condition: string;
  humidity: number;
  windKmh: number;
  uvIndex: number;
}

export interface PhoneSettings {
  wifi: boolean;
  airplaneMode: boolean;
  bluetooth: boolean;
  silent: boolean;
  charging: boolean;
  battery: number;
  brightness: number;
  volume: number;
  phoneDarkMode: boolean;
  wallpaperId: string;
  fontScale: 'normal' | 'large';
  showTouchCursor: boolean;
}

export interface CustomAppDefinition {
  id: string;
  name: string;
  category: string;
  mode: 'url' | 'html';
  url?: string;
  htmlCode?: string;
  accentColor: string;
  description: string;
  createdAt: string;
}

export interface MobileAppMeta {
  id: string;
  name: string;
  category: string;
  description: string;
  accentColor: string;
  isBuiltIn: boolean;
  docked?: boolean;
  iconName: string;
  customApp?: CustomAppDefinition;
}

export interface NoteItem {
  id: string;
  title: string;
  body: string;
  updatedAt: string;
  pinned: boolean;
  tag: string;
}

export interface WalletTx {
  id: string;
  title: string;
  category: 'Income' | 'Food' | 'Transport' | 'Bills' | 'Savings' | 'Other';
  amount: number;
  type: 'in' | 'out';
  createdAt: string;
}

export interface PhotoSnap {
  id: string;
  dataUrl: string;
  filter: string;
  createdAt: string;
}

export interface ActivityLogEntry {
  id: string;
  time: string;
  category: 'App' | 'System' | 'Network' | 'APK' | 'Capture';
  message: string;
}

export interface ScreenshotItem {
  id: string;
  deviceName: string;
  appName: string;
  dataUrl: string;
  dimensions: string;
  createdAt: string;
}

export interface ZipEntryInfo {
  name: string;
  compressedSize: number;
  uncompressedSize: number;
  compressionMethod: number;
}

export interface ApkInspectionReport {
  fileName: string;
  fileSize: number;
  sha256: string;
  isValidZip: boolean;
  entryCount: number;
  entries: ZipEntryInfo[];
  hasManifest: boolean;
  hasDex: boolean;
  dexCount: number;
  hasResources: boolean;
  hasSignatures: boolean;
  abis: string[];
  inspectedAt: string;
}
