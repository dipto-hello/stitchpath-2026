const STORAGE_PREFIX = 'stitchpath_v1_';
const memoryFallback = new Map<string, string>();

function isLocalStorageAvailable(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    const testKey = `${STORAGE_PREFIX}__probe__`;
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

export function readStorage<T>(key: string, fallback: T): T {
  const fullKey = `${STORAGE_PREFIX}${key}`;
  try {
    const raw = isLocalStorageAvailable()
      ? window.localStorage.getItem(fullKey)
      : memoryFallback.get(fullKey) ?? null;
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): boolean {
  const fullKey = `${STORAGE_PREFIX}${key}`;
  try {
    const serialized = JSON.stringify(value);
    if (isLocalStorageAvailable()) {
      window.localStorage.setItem(fullKey, serialized);
    } else {
      memoryFallback.set(fullKey, serialized);
    }
    return true;
  } catch {
    return false;
  }
}

export function clearAllStorage(): void {
  try {
    if (isLocalStorageAvailable()) {
      const toRemove: string[] = [];
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith(STORAGE_PREFIX)) toRemove.push(k);
      }
      toRemove.forEach((k) => window.localStorage.removeItem(k));
    }
  } catch {
    // ignore storage quota/security errors
  }
  memoryFallback.clear();
}

export interface StorageEntryInfo {
  key: string;
  bytes: number;
  source: 'localStorage' | 'memory';
}

export function inspectStorage(): StorageEntryInfo[] {
  const entries: StorageEntryInfo[] = [];
  try {
    if (isLocalStorageAvailable()) {
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith(STORAGE_PREFIX)) {
          const val = window.localStorage.getItem(k) ?? '';
          entries.push({ key: k, bytes: val.length, source: 'localStorage' });
        }
      }
      return entries.sort((a, b) => a.key.localeCompare(b.key));
    }
  } catch {
    // fallback below
  }
  memoryFallback.forEach((val, key) => {
    entries.push({ key, bytes: val.length, source: 'memory' });
  });
  return entries.sort((a, b) => a.key.localeCompare(b.key));
}
