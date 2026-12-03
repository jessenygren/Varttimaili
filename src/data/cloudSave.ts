export const SAVE_STORAGE_KEY = 'varttimaili-lahti-save-v3';
export const RECOVERY_KEY_STORAGE = 'varttimaili_recovery_key_v1';
export const LAST_CLOUD_SYNC_STORAGE = 'varttimaili_last_cloud_sync_v1';

// Unambiguous alphabet: excludes 0, O, 1, I, L (31 chars -> ~79 bits of entropy for 16 chars)
const KEY_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const RECOVERY_KEY_RE =
  /^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/;

/** Generate a cryptographically secure random recovery key: XXXX-XXXX-XXXX-XXXX */
export function generateRecoveryKey(): string {
  const bytes = new Uint8Array(16);
  window.crypto.getRandomValues(bytes);
  let chars = '';
  for (let i = 0; i < 16; i++) {
    chars += KEY_ALPHABET[bytes[i] % KEY_ALPHABET.length];
  }
  return `${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}-${chars.slice(12, 16)}`;
}

/** Auto-format user input as XXXX-XXXX-XXXX-XXXX while typing */
export function formatRecoveryKeyInput(raw: string): string {
  const cleaned = raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16);
  const parts: string[] = [];
  for (let i = 0; i < cleaned.length; i += 4) {
    parts.push(cleaned.slice(i, i + 4));
  }
  return parts.join('-');
}

export function isValidRecoveryKey(raw: string): boolean {
  return RECOVERY_KEY_RE.test(formatRecoveryKeyInput(raw));
}

/** Return existing recovery key from localStorage or generate & persist a fresh one */
export function getOrCreateRecoveryKey(): string {
  try {
    const existing = window.localStorage.getItem(RECOVERY_KEY_STORAGE);
    if (existing && RECOVERY_KEY_RE.test(existing)) {
      return existing;
    }
    const fresh = generateRecoveryKey();
    window.localStorage.setItem(RECOVERY_KEY_STORAGE, fresh);
    return fresh;
  } catch {
    return generateRecoveryKey();
  }
}

export function setStoredRecoveryKey(key: string): void {
  try {
    const formatted = formatRecoveryKeyInput(key);
    if (RECOVERY_KEY_RE.test(formatted)) {
      window.localStorage.setItem(RECOVERY_KEY_STORAGE, formatted);
    }
  } catch {
    // Ignore storage errors safely
  }
}

export function getLastCloudSyncIso(): string | null {
  try {
    return window.localStorage.getItem(LAST_CLOUD_SYNC_STORAGE);
  } catch {
    return null;
  }
}

/** Upload the player's current localStorage save snapshot to Netlify Blobs via /api/cloudsave */
export async function uploadCurrentSaveToCloud(): Promise<{
  ok: boolean;
  savedAt?: string;
  error?: string;
}> {
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) {
      return { ok: false, error: 'Ei vielä tallennettavaa pelidataa.' };
    }
    const saveData = JSON.parse(raw) as Record<string, unknown>;
    const recoveryKey = getOrCreateRecoveryKey();

    const res = await fetch('/api/cloudsave', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'save',
        recoveryKey,
        saveData,
      }),
    });

    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      savedAt?: string;
      error?: string;
    };

    if (!res.ok || !data.ok) {
      return {
        ok: false,
        error: data.error ?? 'Pilvitallennus epäonnistui. Yritä hetken kuluttua uudelleen.',
      };
    }

    if (data.savedAt) {
      try {
        window.localStorage.setItem(LAST_CLOUD_SYNC_STORAGE, data.savedAt);
      } catch {
        // Ignore
      }
    }

    return { ok: true, savedAt: data.savedAt };
  } catch {
    return {
      ok: false,
      error: 'Ei yhteyttä pilvitallennuspalvelimeen.',
    };
  }
}

/** Restore an existing character & save from Netlify Blobs using a recovery key */
export async function restoreSaveFromCloud(rawKey: string): Promise<{
  ok: boolean;
  savedAt?: string;
  error?: string;
}> {
  const formatted = formatRecoveryKeyInput(rawKey);
  if (!RECOVERY_KEY_RE.test(formatted)) {
    return {
      ok: false,
      error: 'Tarkista palautusavain! Muodon tulee olla XXXX-XXXX-XXXX-XXXX.',
    };
  }

  try {
    const res = await fetch('/api/cloudsave', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'load',
        recoveryKey: formatted,
      }),
    });

    const data = (await res.json().catch(() => ({}))) as {
      found?: boolean;
      savedAt?: string;
      saveData?: Record<string, unknown>;
      error?: string;
    };

    if (!res.ok || !data.found || !data.saveData) {
      return {
        ok: false,
        error: data.error ?? 'Tällä palautusavaimella ei löytynyt pilvitallennusta.',
      };
    }

    // Persist restored save + recovery key cleanly to localStorage
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(data.saveData));
    window.localStorage.setItem(RECOVERY_KEY_STORAGE, formatted);
    if (data.savedAt) {
      window.localStorage.setItem(LAST_CLOUD_SYNC_STORAGE, data.savedAt);
    }

    return { ok: true, savedAt: data.savedAt };
  } catch {
    return {
      ok: false,
      error: 'Ei yhteyttä pilvitallennuspalvelimeen.',
    };
  }
}
