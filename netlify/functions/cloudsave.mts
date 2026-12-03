import crypto from 'node:crypto';
import { getStore } from '@netlify/blobs';
import type { Config, Context } from '@netlify/functions';

const STORE_NAME = 'varttimaili-cloudsaves';
const SAVE_PREFIX = 'saves/';
const MAX_BODY_BYTES = 256 * 1024; // 256 KB max save payload

// Strict recovery key format: XXXX-XXXX-XXXX-XXXX using unambiguous alphabet
const RECOVERY_KEY_RE = /^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/;

interface StoredCloudSave {
  version: number;
  savedAt: string;
  saveData: Record<string, unknown>;
}

function normalizeRecoveryKey(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (cleaned.length !== 16) return null;
  const formatted = `${cleaned.slice(0, 4)}-${cleaned.slice(4, 8)}-${cleaned.slice(8, 12)}-${cleaned.slice(12, 16)}`;
  if (!RECOVERY_KEY_RE.test(formatted)) return null;
  return formatted;
}

function hashRecoveryKey(normalizedKey: string): string {
  return crypto
    .createHash('sha256')
    .update(`varttimaili_cloudsave_v1:${normalizedKey}`)
    .digest('hex');
}

function jsonResponse(payload: unknown, status = 200): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-store',
    },
  });
}

async function readBoundedJson(req: Request): Promise<Record<string, unknown>> {
  const text = await req.text();
  if (new TextEncoder().encode(text).length > MAX_BODY_BYTES) {
    throw new Error('PAYLOAD_TOO_LARGE');
  }
  const parsed = JSON.parse(text);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('INVALID_JSON');
  }
  return parsed as Record<string, unknown>;
}

export default async (req: Request, _context: Context) => {
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  let body: Record<string, unknown>;
  try {
    body = await readBoundedJson(req);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'INVALID_JSON';
    return jsonResponse({ error: msg }, msg === 'PAYLOAD_TOO_LARGE' ? 413 : 400);
  }

  const action = body.action;
  const normalizedKey = normalizeRecoveryKey(body.recoveryKey);
  if (!normalizedKey) {
    return jsonResponse(
      { error: 'Virheellinen palautusavain (muoto: XXXX-XXXX-XXXX-XXXX).' },
      400
    );
  }

  const keyHash = hashRecoveryKey(normalizedKey);
  const blobKey = `${SAVE_PREFIX}${keyHash}`;
  const store = getStore({ name: STORE_NAME, consistency: 'strong' });

  if (action === 'save') {
    const saveData = body.saveData;
    if (!saveData || typeof saveData !== 'object' || Array.isArray(saveData)) {
      return jsonResponse({ error: 'Invalid saveData payload' }, 400);
    }

    const record: StoredCloudSave = {
      version: 1,
      savedAt: new Date().toISOString(),
      saveData: saveData as Record<string, unknown>,
    };

    await store.setJSON(blobKey, record);
    return jsonResponse({ ok: true, savedAt: record.savedAt });
  }

  if (action === 'load') {
    const existing = (await store.get(blobKey, { type: 'json' })) as StoredCloudSave | null;
    if (!existing || !existing.saveData) {
      return jsonResponse(
        { found: false, error: 'Tällä palautusavaimella ei löytynyt pilvitallennusta.' },
        404
      );
    }
    return jsonResponse({
      found: true,
      savedAt: existing.savedAt,
      saveData: existing.saveData,
    });
  }

  return jsonResponse({ error: 'Unknown action' }, 400);
};

export const config: Config = {
  path: '/api/cloudsave',
  method: ['POST'],
  rateLimit: {
    action: 'rate_limit',
    aggregateBy: 'ip',
    windowSize: 60,
    windowLimit: 30,
  },
};
