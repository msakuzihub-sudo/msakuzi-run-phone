import { ApkInspectionReport, ZipEntryInfo } from '../types/emulator';

function toHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function readZipEntries(buffer: ArrayBuffer): { isValidZip: boolean; entries: ZipEntryInfo[] } {
  const view = new DataView(buffer);
  const len = buffer.byteLength;
  const minEocdSize = 22;

  if (len < minEocdSize) {
    return { isValidZip: false, entries: [] };
  }

  // Locate End of Central Directory (signature 0x06054b50)
  const searchStart = Math.max(0, len - 65557);
  let eocdOffset = -1;
  for (let i = len - minEocdSize; i >= searchStart; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }

  if (eocdOffset === -1) {
    return { isValidZip: false, entries: [] };
  }

  const totalEntries = view.getUint16(eocdOffset + 10, true);
  const cdOffset = view.getUint32(eocdOffset + 16, true);
  const entries: ZipEntryInfo[] = [];
  const decoder = new TextDecoder('utf-8', { fatal: false });

  let offset = cdOffset;
  let parsed = 0;

  while (offset + 46 <= len && parsed < totalEntries && parsed < 5000) {
    const sig = view.getUint32(offset, true);
    if (sig !== 0x02014b50) break;

    const compressionMethod = view.getUint16(offset + 10, true);
    const compressedSize = view.getUint32(offset + 20, true);
    const uncompressedSize = view.getUint32(offset + 24, true);
    const fileNameLen = view.getUint16(offset + 28, true);
    const extraLen = view.getUint16(offset + 30, true);
    const commentLen = view.getUint16(offset + 32, true);

    const nameStart = offset + 46;
    const nameEnd = nameStart + fileNameLen;
    if (nameEnd > len) break;

    const nameBytes = new Uint8Array(buffer, nameStart, fileNameLen);
    const name = decoder.decode(nameBytes);

    entries.push({
      name,
      compressedSize,
      uncompressedSize,
      compressionMethod,
    });

    offset = nameEnd + extraLen + commentLen;
    parsed++;
  }

  return { isValidZip: true, entries };
}

export async function inspectApkFile(file: File): Promise<ApkInspectionReport> {
  const buffer = await file.arrayBuffer();

  let sha256 = 'Unavailable';
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
    sha256 = toHex(hashBuffer);
  }

  const { isValidZip, entries } = readZipEntries(buffer);
  const lowerNames = entries.map((e) => e.name.toLowerCase());

  const hasManifest = lowerNames.includes('androidmanifest.xml');
  const dexCount = lowerNames.filter((n) => /^classes\d*\.dex$/.test(n)).length;
  const hasDex = dexCount > 0;
  const hasResources = lowerNames.includes('resources.arsc');
  const hasSignatures = lowerNames.some(
    (n) => n.startsWith('meta-inf/') && (n.endsWith('.rsa') || n.endsWith('.dsa') || n.endsWith('.ec') || n.endsWith('.sf')),
  );

  const abiSet = new Set<string>();
  for (const e of entries) {
    const match = /^lib\/([^/]+)\//.exec(e.name);
    if (match && match[1]) {
      abiSet.add(match[1]);
    }
  }

  return {
    fileName: file.name,
    fileSize: file.size,
    sha256,
    isValidZip,
    entryCount: entries.length,
    entries,
    hasManifest,
    hasDex,
    dexCount,
    hasResources,
    hasSignatures,
    abis: Array.from(abiSet),
    inspectedAt: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
  };
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(k)));
  return `${(bytes / Math.pow(k, i)).toFixed(i === 0 ? 0 : 2)} ${units[i]}`;
}
