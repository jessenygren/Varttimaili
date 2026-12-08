import crypto from 'node:crypto';
import { getStore } from '@netlify/blobs';
import type { Config, Context } from '@netlify/functions';

const STORE_NAME = 'varttimaili-leaderboard';
const ENTRY_PREFIX = 'entries/';
const MAX_BODY_BYTES = 8 * 1024; // 8 KB hard cap per request

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const SAFE_ID_RE = /^[a-zA-Z0-9_-]{1,48}$/;

const VALID_AVATARS = new Set([
  'lippalakki_takapiiska',
  'amis_viikset',
  'jenkkiauto_tottoro',
  'koneistamo_pipo',
  'naiskuski_ponnari',
  'naiskuski_aurinkolasit',
  'naiskuski_kypara',
  'liekki_kypara',
  'kalastajahattu',
  'irokeesi_huivi',
  'hitsari_parta',
  'turbo_nortti',
]);

const VALID_TINTS = new Set(['none', 'light', 'dark', 'limo']);
const VALID_HEADLIGHTS = new Set(['halogen', 'xenon', 'led', 'kusivalot']);
const VALID_WRAPS = new Set([
  'none',
  'racing_stripes',
  'side_flames',
  'rally_stripe',
  'two_tone_black',
  'carbon_hood',
]);
const VALID_WHEELS = new Set([
  'stock',
  'steel',
  'alloy',
  'bbs',
  'fuchs',
  'muscle',
  'inca',
  'ev_aero',
  'slick',
]);
const VALID_FUELS = new Set(['98E5', 'E85', 'DIESEL', 'NITRO']);

interface StoredLeaderboardRecord {
  id: string;
  ownerTokenHash: string; // SHA-256 hash — NEVER returned in GET responses!
  driverNickname: string;
  avatar: string;
  avatarBg: string;
  updatedAt: string;
  car: {
    instanceId: string;
    modelId: string;
    color: string;
    parts: {
      induction: string;
      exhaust: string;
      gearbox: string;
      tires: string;
      weight: string;
      nos: string;
    };
    machining: string[];
    swappedEngineId?: string;
    fuelGrade: string;
    windowTint?: string;
    headlightType?: string;
    liveryWrap?: string;
    customWheelStyle?: string;
    customWheelColor?: string;
    rustLevel?: number;
    bestEt: number | null;
    bestTrapKmh: number | null;
    bestTopSpeedKmh: number | null;
    totalDistanceKm?: number;
    wins: number;
    losses: number;
    racesRun: number;
  };
}

function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(`varttimaili_lb_v1:${rawToken}`).digest('hex');
}

function sanitizeNickname(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F<>'"`\\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length < 2 || cleaned.length > 20) return null;
  return cleaned;
}

function toPublicEntry(rec: StoredLeaderboardRecord) {
  return {
    id: rec.id,
    driverNickname: rec.driverNickname,
    avatar: rec.avatar,
    avatarBg: rec.avatarBg,
    updatedAt: rec.updatedAt,
    car: rec.car,
  };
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

function validateAndSanitizeSubmission(
  body: Record<string, unknown>
): { ok: true; record: StoredLeaderboardRecord } | { ok: false; error: string } {
  const rawToken = body.clientToken;
  if (typeof rawToken !== 'string' || rawToken.length < 16 || rawToken.length > 128) {
    return { ok: false, error: 'Invalid client token' };
  }

  const nickname = sanitizeNickname(body.driverNickname);
  if (!nickname) {
    return { ok: false, error: 'Invalid nickname (2–20 safe characters required)' };
  }

  const avatar =
    typeof body.avatar === 'string' && VALID_AVATARS.has(body.avatar)
      ? body.avatar
      : 'lippalakki_takapiiska';
  const avatarBg =
    typeof body.avatarBg === 'string' && HEX_COLOR_RE.test(body.avatarBg)
      ? body.avatarBg
      : '#f59e0b';

  const car = body.car as Record<string, unknown> | undefined;
  if (!car || typeof car !== 'object') {
    return { ok: false, error: 'Missing car payload' };
  }

  if (typeof car.instanceId !== 'string' || !SAFE_ID_RE.test(car.instanceId)) {
    return { ok: false, error: 'Invalid car instanceId' };
  }
  if (typeof car.modelId !== 'string' || !SAFE_ID_RE.test(car.modelId)) {
    return { ok: false, error: 'Invalid car modelId' };
  }
  const color =
    typeof car.color === 'string' && HEX_COLOR_RE.test(car.color) ? car.color : '#dc2626';

  const parts = car.parts as Record<string, unknown> | undefined;
  if (!parts || typeof parts !== 'object') {
    return { ok: false, error: 'Missing car parts' };
  }
  const partKeys = ['induction', 'exhaust', 'gearbox', 'tires', 'weight', 'nos'] as const;
  const cleanParts: Record<string, string> = {};
  for (const k of partKeys) {
    const val = parts[k];
    if (typeof val !== 'string' || !SAFE_ID_RE.test(val)) {
      return { ok: false, error: `Invalid part ${k}` };
    }
    cleanParts[k] = val;
  }

  const machiningRaw = Array.isArray(car.machining) ? car.machining : [];
  const machining = machiningRaw
    .filter((m): m is string => typeof m === 'string' && SAFE_ID_RE.test(m))
    .slice(0, 12);

  const swappedEngineId =
    typeof car.swappedEngineId === 'string' && SAFE_ID_RE.test(car.swappedEngineId)
      ? car.swappedEngineId
      : undefined;

  const fuelGrade =
    typeof car.fuelGrade === 'string' && VALID_FUELS.has(car.fuelGrade) ? car.fuelGrade : '98E5';

  // Anti-tampering plausibility bounds
  let bestEt: number | null = null;
  if (typeof car.bestEt === 'number' && Number.isFinite(car.bestEt)) {
    if (car.bestEt < 4.2 || car.bestEt > 45.0) {
      return { ok: false, error: 'Implausible 1/4 mile ET rejected' };
    }
    bestEt = Number(car.bestEt.toFixed(3));
  }

  let bestTrapKmh: number | null = null;
  if (typeof car.bestTrapKmh === 'number' && Number.isFinite(car.bestTrapKmh)) {
    if (car.bestTrapKmh < 0 || car.bestTrapKmh > 550) {
      return { ok: false, error: 'Implausible trap speed rejected' };
    }
    bestTrapKmh = Math.round(car.bestTrapKmh);
  }

  let bestTopSpeedKmh: number | null = null;
  if (typeof car.bestTopSpeedKmh === 'number' && Number.isFinite(car.bestTopSpeedKmh)) {
    if (car.bestTopSpeedKmh < 0 || car.bestTopSpeedKmh > 550) {
      return { ok: false, error: 'Implausible top speed rejected' };
    }
    bestTopSpeedKmh = Math.round(car.bestTopSpeedKmh);
  }

  const wins =
    typeof car.wins === 'number' && Number.isInteger(car.wins) && car.wins >= 0 && car.wins <= 50000
      ? car.wins
      : 0;
  const losses =
    typeof car.losses === 'number' &&
    Number.isInteger(car.losses) &&
    car.losses >= 0 &&
    car.losses <= 50000
      ? car.losses
      : 0;
  const racesRun =
    typeof car.racesRun === 'number' &&
    Number.isInteger(car.racesRun) &&
    car.racesRun >= 0 &&
    car.racesRun <= 100000
      ? car.racesRun
      : wins + losses;

  if (wins > racesRun + 5) {
    return { ok: false, error: 'Inconsistent win count rejected' };
  }

  const ownerTokenHash = hashToken(rawToken);
  const entryId = `pl_${ownerTokenHash.slice(0, 12)}_${car.instanceId}`;

  return {
    ok: true,
    record: {
      id: entryId,
      ownerTokenHash,
      driverNickname: nickname,
      avatar,
      avatarBg,
      updatedAt: new Date().toISOString(),
      car: {
        instanceId: car.instanceId,
        modelId: car.modelId,
        color,
        parts: cleanParts as StoredLeaderboardRecord['car']['parts'],
        machining,
        swappedEngineId,
        fuelGrade,
        windowTint:
          typeof car.windowTint === 'string' && VALID_TINTS.has(car.windowTint)
            ? car.windowTint
            : 'none',
        headlightType:
          typeof car.headlightType === 'string' && VALID_HEADLIGHTS.has(car.headlightType)
            ? car.headlightType
            : 'halogen',
        liveryWrap:
          typeof car.liveryWrap === 'string' && VALID_WRAPS.has(car.liveryWrap)
            ? car.liveryWrap
            : 'none',
        customWheelStyle:
          typeof car.customWheelStyle === 'string' && VALID_WHEELS.has(car.customWheelStyle)
            ? car.customWheelStyle
            : 'stock',
        customWheelColor:
          typeof car.customWheelColor === 'string' && HEX_COLOR_RE.test(car.customWheelColor)
            ? car.customWheelColor
            : undefined,
        rustLevel:
          typeof car.rustLevel === 'number' && Number.isFinite(car.rustLevel)
            ? Math.max(0, Math.min(1, Number(car.rustLevel.toFixed(2))))
            : 0,
        bestEt,
        bestTrapKmh,
        bestTopSpeedKmh,
        totalDistanceKm:
          typeof car.totalDistanceKm === 'number' && Number.isFinite(car.totalDistanceKm)
            ? Math.max(0, Math.min(500000, Number(car.totalDistanceKm.toFixed(2))))
            : 0,
        wins,
        losses,
        racesRun,
      },
    },
  };
}

async function listAllPublicEntries() {
  const store = getStore({ name: STORE_NAME, consistency: 'strong' });
  const { blobs } = await store.list({ prefix: ENTRY_PREFIX });
  const records = await Promise.all(
    blobs.map(async (b) => {
      try {
        const rec = (await store.get(b.key, { type: 'json' })) as StoredLeaderboardRecord | null;
        return rec ? toPublicEntry(rec) : null;
      } catch {
        return null;
      }
    })
  );
  return records.filter((r): r is ReturnType<typeof toPublicEntry> => r !== null);
}

export default async (req: Request, _context: Context) => {
  const store = getStore({ name: STORE_NAME, consistency: 'strong' });

  if (req.method === 'GET') {
    const entries = await listAllPublicEntries();
    return jsonResponse({
      updatedAt: new Date().toISOString(),
      entries,
    });
  }

  if (req.method === 'POST') {
    try {
      const body = await readBoundedJson(req);
      const validated = validateAndSanitizeSubmission(body);
      if (!validated.ok) {
        return jsonResponse({ error: validated.error }, 400);
      }
      const rec = validated.record;
      const key = `${ENTRY_PREFIX}${rec.id}`;

      // Verify ownership if entry already exists
      const existing = (await store.get(key, { type: 'json' })) as StoredLeaderboardRecord | null;
      if (existing && existing.ownerTokenHash !== rec.ownerTokenHash) {
        return jsonResponse({ error: 'Forbidden: ownership mismatch' }, 403);
      }

      await store.setJSON(key, rec);
      const entries = await listAllPublicEntries();
      return jsonResponse({
        ok: true,
        updatedAt: rec.updatedAt,
        entries,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'BAD_REQUEST';
      return jsonResponse({ error: msg }, msg === 'PAYLOAD_TOO_LARGE' ? 413 : 400);
    }
  }

  if (req.method === 'DELETE') {
    try {
      const body = await readBoundedJson(req);
      const rawToken = body.clientToken;
      if (typeof rawToken !== 'string' || rawToken.length < 16) {
        return jsonResponse({ error: 'Invalid client token' }, 400);
      }
      const tokenHash = hashToken(rawToken);
      const ownerPrefix = `${ENTRY_PREFIX}pl_${tokenHash.slice(0, 12)}_`;
      const { blobs } = await store.list({ prefix: ownerPrefix });
      await Promise.all(
        blobs.map(async (b) => {
          const rec = (await store.get(b.key, { type: 'json' })) as StoredLeaderboardRecord | null;
          if (rec && rec.ownerTokenHash === tokenHash) {
            await store.delete(b.key);
          }
        })
      );
      const entries = await listAllPublicEntries();
      return jsonResponse({
        ok: true,
        updatedAt: new Date().toISOString(),
        entries,
      });
    } catch {
      return jsonResponse({ error: 'Invalid delete request' }, 400);
    }
  }

  return jsonResponse({ error: 'Method not allowed' }, 405);
};

export const config: Config = {
  path: '/api/leaderboard',
  method: ['GET', 'POST', 'DELETE'],
  rateLimit: {
    action: 'rate_limit',
    aggregateBy: 'ip',
    windowSize: 60,
    windowLimit: 30,
  },
};
