import type { PoseItem, SessionState } from '../types/pose';

const SESSION_KEY = 'pose_roulette_session_v1';
const DISABLED_DEFAULTS_KEY = 'pose_roulette_disabled_defaults_v1';
const CUSTOM_POSES_KEY = 'pose_roulette_custom_poses_v1';

const DB_NAME = 'pose_roulette_db';
const DB_VERSION = 1;
const STORE_NAME = 'custom_poses';

export const DEFAULT_SESSION_STATE: SessionState = {
  round: 1,
  usedPoseIds: [],
  currentSpinIds: [],
  wheelWinnerId: null,
  phase: 'IDLE',
  history: [],
  soundEnabled: true,
};

export function loadSessionState(): SessionState {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return DEFAULT_SESSION_STATE;
    const parsed = JSON.parse(raw) as Partial<SessionState>;
    // If user refreshed mid-spin, restore cleanly to RESULTS if spin IDs exist, else IDLE
    const phase =
      parsed.phase === 'SPINNING'
        ? parsed.currentSpinIds && parsed.currentSpinIds.length > 0
          ? 'RESULTS'
          : 'IDLE'
        : parsed.phase || 'IDLE';

    return {
      round: typeof parsed.round === 'number' ? Math.min(8, Math.max(1, parsed.round)) : 1,
      usedPoseIds: Array.isArray(parsed.usedPoseIds) ? parsed.usedPoseIds : [],
      currentSpinIds: Array.isArray(parsed.currentSpinIds) ? parsed.currentSpinIds : [],
      wheelWinnerId: typeof parsed.wheelWinnerId === 'string' ? parsed.wheelWinnerId : null,
      phase,
      history: Array.isArray(parsed.history) ? parsed.history : [],
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    };
  } catch {
    return DEFAULT_SESSION_STATE;
  }
}

export function saveSessionState(state: SessionState): void {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors in restricted browsing modes
  }
}

export function loadDisabledDefaultIds(): string[] {
  try {
    const raw = localStorage.getItem(DISABLED_DEFAULTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveDisabledDefaultIds(ids: string[]): void {
  try {
    localStorage.setItem(DISABLED_DEFAULTS_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage errors
  }
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadCustomPoses(): Promise<PoseItem[]> {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const items = (req.result as PoseItem[]) || [];
        resolve(items);
      };
      req.onerror = () => resolve([]);
    });
  } catch {
    try {
      const raw = localStorage.getItem(CUSTOM_POSES_KEY);
      return raw ? (JSON.parse(raw) as PoseItem[]) : [];
    } catch {
      return [];
    }
  }
}

export async function saveCustomPoses(poses: PoseItem[]): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.clear();
      poses.forEach((pose) => store.put(pose));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    try {
      localStorage.setItem(CUSTOM_POSES_KEY, JSON.stringify(poses));
    } catch {
      // Ignore storage fallback error
    }
  }
}
