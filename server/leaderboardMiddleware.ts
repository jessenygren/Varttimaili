import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const LEADERBOARD_FILE = path.join(DATA_DIR, 'leaderboard.json');
const CLOUDSAVE_DIR = path.join(DATA_DIR, 'cloudsaves');
const MAX_BODY_BYTES = 8 * 1024; // 8 KB hard cap per leaderboard request
const MAX_CLOUDSAVE_BYTES = 256 * 1024; // 256 KB hard cap per cloud save
const RECOVERY_KEY_RE =
  /^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}-[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{4}$/;
const MAX_STORED_ENTRIES = 200; // Cap file size on disk
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_WRITES = 25;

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
  ownerTokenHash: string; // SHA-256 hash — NEVER sent back in GET responses!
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
    wins: number;
    losses: number;
    racesRun: number;
  };
}

interface LeaderboardFileSchema {
  version: number;
  updatedAt: string;
  entries: StoredLeaderboardRecord[];
}

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX_WRITES) {
    return false;
  }
  entry.count += 1;
  return true;
}

function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(`varttimaili_lb_v1:${rawToken}`).digest('hex');
}

function sanitizeNickname(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  // Strip control characters and HTML-sensitive chars
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F<>'"`\\]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length < 2 || cleaned.length > 20) return null;
  return cleaned;
}

function readLeaderboardFile(): LeaderboardFileSchema {
  try {
    if (!fs.existsSync(LEADERBOARD_FILE)) {
      return { version: 1, updatedAt: new Date().toISOString(), entries: [] };
    }
    const raw = fs.readFileSync(LEADERBOARD_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LeaderboardFileSchema>;
    if (!Array.isArray(parsed.entries)) {
      return { version: 1, updatedAt: new Date().toISOString(), entries: [] };
    }
    return {
      version: 1,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
      entries: parsed.entries,
    };
  } catch {
    return { version: 1, updatedAt: new Date().toISOString(), entries: [] };
  }
}

function writeLeaderboardFileAtomic(data: LeaderboardFileSchema): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpPath = `${LEADERBOARD_FILE}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, LEADERBOARD_FILE);
}

function toPublicEntry(rec: StoredLeaderboardRecord) {
  // Strictly omit ownerTokenHash so tokens/hashes never leak
  return {
    id: rec.id,
    driverNickname: rec.driverNickname,
    avatar: rec.avatar,
    avatarBg: rec.avatarBg,
    updatedAt: rec.updatedAt,
    car: rec.car,
  };
}

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function readJsonBody(
  req: IncomingMessage,
  maxBytes = MAX_BODY_BYTES
): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        const parsed = JSON.parse(text);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          reject(new Error('INVALID_JSON'));
          return;
        }
        resolve(parsed as Record<string, unknown>);
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', () => reject(new Error('READ_ERROR')));
  });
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

  // Plausibility & anti-tampering bounds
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
        wins,
        losses,
        racesRun,
      },
    },
  };
}

export function leaderboardApiPlugin(): Plugin {
  return {
    name: 'varttimaili-secure-leaderboard-api',
    configureServer(server) {
      server.middlewares.use('/api/leaderboard', async (req, res, next) => {
        const ip = req.socket.remoteAddress ?? 'local';

        if (req.method === 'GET') {
          const data = readLeaderboardFile();
          sendJson(res, 200, {
            updatedAt: data.updatedAt,
            entries: data.entries.map(toPublicEntry),
          });
          return;
        }

        if (req.method === 'POST') {
          if (!checkRateLimit(ip)) {
            sendJson(res, 429, { error: 'Rate limit exceeded. Try again shortly.' });
            return;
          }
          try {
            const body = await readJsonBody(req);
            const validated = validateAndSanitizeSubmission(body);
            if (!validated.ok) {
              sendJson(res, 400, { error: validated.error });
              return;
            }
            const file = readLeaderboardFile();
            const rec = validated.record;
            const existingIdx = file.entries.findIndex((e) => e.id === rec.id);
            if (existingIdx >= 0) {
              // Ownership verification: only original token holder can overwrite
              if (file.entries[existingIdx].ownerTokenHash !== rec.ownerTokenHash) {
                sendJson(res, 403, { error: 'Forbidden: ownership mismatch' });
                return;
              }
              file.entries[existingIdx] = rec;
            } else {
              file.entries.push(rec);
              if (file.entries.length > MAX_STORED_ENTRIES) {
                file.entries.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
                file.entries = file.entries.slice(0, MAX_STORED_ENTRIES);
              }
            }
            file.updatedAt = new Date().toISOString();
            writeLeaderboardFileAtomic(file);
            sendJson(res, 200, {
              ok: true,
              updatedAt: file.updatedAt,
              entries: file.entries.map(toPublicEntry),
            });
          } catch (err) {
            const msg = err instanceof Error ? err.message : 'BAD_REQUEST';
            sendJson(res, msg === 'PAYLOAD_TOO_LARGE' ? 413 : 400, { error: msg });
          }
          return;
        }

        if (req.method === 'DELETE') {
          if (!checkRateLimit(ip)) {
            sendJson(res, 429, { error: 'Rate limit exceeded.' });
            return;
          }
          try {
            const body = await readJsonBody(req);
            const rawToken = body.clientToken;
            if (typeof rawToken !== 'string' || rawToken.length < 16) {
              sendJson(res, 400, { error: 'Invalid client token' });
              return;
            }
            const tokenHash = hashToken(rawToken);
            const file = readLeaderboardFile();
            file.entries = file.entries.filter((e) => e.ownerTokenHash !== tokenHash);
            file.updatedAt = new Date().toISOString();
            writeLeaderboardFileAtomic(file);
            sendJson(res, 200, {
              ok: true,
              updatedAt: file.updatedAt,
              entries: file.entries.map(toPublicEntry),
            });
          } catch {
            sendJson(res, 400, { error: 'Invalid delete request' });
          }
          return;
        }

        next();
      });

      // Local dev mirror for /api/cloudsave (uses SHA-256 hash filenames under data/cloudsaves/)
      server.middlewares.use('/api/cloudsave', async (req, res, next) => {
        if (req.method !== 'POST') {
          next();
          return;
        }
        const ip = req.socket.remoteAddress ?? 'local';
        if (!checkRateLimit(ip)) {
          sendJson(res, 429, { error: 'Rate limit exceeded.' });
          return;
        }
        try {
          const body = await readJsonBody(req, MAX_CLOUDSAVE_BYTES);
          const rawKey = typeof body.recoveryKey === 'string' ? body.recoveryKey : '';
          const cleaned = rawKey.toUpperCase().replace(/[^A-Z0-9]/g, '');
          const formatted =
            cleaned.length === 16
              ? `${cleaned.slice(0, 4)}-${cleaned.slice(4, 8)}-${cleaned.slice(8, 12)}-${cleaned.slice(12, 16)}`
              : '';
          if (!RECOVERY_KEY_RE.test(formatted)) {
            sendJson(res, 400, {
              error: 'Virheellinen palautusavain (muoto: XXXX-XXXX-XXXX-XXXX).',
            });
            return;
          }
          const hash = crypto
            .createHash('sha256')
            .update(`varttimaili_cloudsave_v1:${formatted}`)
            .digest('hex');
          const filePath = path.join(CLOUDSAVE_DIR, `${hash}.json`);

          if (body.action === 'save') {
            if (!body.saveData || typeof body.saveData !== 'object' || Array.isArray(body.saveData)) {
              sendJson(res, 400, { error: 'Invalid saveData payload' });
              return;
            }
            fs.mkdirSync(CLOUDSAVE_DIR, { recursive: true });
            const record = {
              version: 1,
              savedAt: new Date().toISOString(),
              saveData: body.saveData,
            };
            const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
            fs.writeFileSync(tmp, JSON.stringify(record), 'utf8');
            fs.renameSync(tmp, filePath);
            sendJson(res, 200, { ok: true, savedAt: record.savedAt });
            return;
          }

          if (body.action === 'load') {
            if (!fs.existsSync(filePath)) {
              sendJson(res, 404, {
                found: false,
                error: 'Tällä palautusavaimella ei löytynyt pilvitallennusta.',
              });
              return;
            }
            const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8')) as {
              savedAt?: string;
              saveData?: Record<string, unknown>;
            };
            if (!parsed.saveData) {
              sendJson(res, 404, {
                found: false,
                error: 'Tallennustiedosto oli tyhjä.',
              });
              return;
            }
            sendJson(res, 200, {
              found: true,
              savedAt: parsed.savedAt ?? new Date().toISOString(),
              saveData: parsed.saveData,
            });
            return;
          }

          sendJson(res, 400, { error: 'Unknown action' });
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'BAD_REQUEST';
          sendJson(res, msg === 'PAYLOAD_TOO_LARGE' ? 413 : 400, { error: msg });
        }
      });
    },
  };
}
