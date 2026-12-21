import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { getPgPool } from '@/lib/db/pool';

export const DEMO_SESSION_COOKIE = 'opsdesk_session';

export const DEMO_LIMITS = {
  maxMessagesPerSession: 12,
  maxEstimatedTokensPerSession: 24_000,
  maxEscalationsPerSession: 2,
  maxRequestsPerMinute: 6,
  maxDailyRequests: 250,
  maxDailyEstimatedTokens: 400_000,
  maxInputChars: 2_000,
} as const;

export interface RequestGeo {
  countryCode: string;
  region: string | null;
  city: string | null;
}

export function estimateTokensFromText(text: string): number {
  return Math.max(1, Math.ceil(text.length / 4));
}

export function isBypassAuthorized(req: Request): boolean {
  const secret = process.env.DEMO_BYPASS_SECRET?.trim();
  if (!secret) return false;
  const provided = req.headers.get('x-opsdesk-bypass-key')?.trim();
  return Boolean(provided && crypto.timingSafeEqual(Buffer.from(provided), Buffer.from(secret)));
}

export async function getOrCreateSessionId(): Promise<{
  sessionId: string;
  isNew: boolean;
}> {
  const cookieStore = await cookies();
  const existing = cookieStore.get(DEMO_SESSION_COOKIE)?.value;
  if (existing && /^[a-f0-9-]{16,64}$/i.test(existing)) {
    return { sessionId: existing, isNew: false };
  }
  return { sessionId: crypto.randomUUID(), isNew: true };
}

export function applySessionCookie(
  res: Response,
  sessionId: string
): Response {
  const isProd = process.env.NODE_ENV === 'production';
  const parts = [
    `${DEMO_SESSION_COOKIE}=${encodeURIComponent(sessionId)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${60 * 60 * 24 * 7}`,
  ];
  if (isProd) parts.push('Secure');
  res.headers.append('Set-Cookie', parts.join('; '));
  return res;
}

export async function ensureTesterSessionRow(sessionId: string, geo: RequestGeo): Promise<void> {
    const pool = getPgPool();
    await pool.query(
      `
      INSERT INTO tester_sessions (session_id, country_code, region, city)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (session_id) DO UPDATE SET
        country_code = CASE
          WHEN tester_sessions.country_code = 'UNKNOWN' THEN EXCLUDED.country_code
          ELSE tester_sessions.country_code
        END,
        region = COALESCE(tester_sessions.region, EXCLUDED.region),
        city = COALESCE(tester_sessions.city, EXCLUDED.city)
      `,
      [sessionId, geo.countryCode, geo.region, geo.city]
    );
  }


  export async function tryConsumeSessionEscalation(
    sessionId: string
  ): Promise<{ allowed: boolean; remaining: number }> {
    const pool = getPgPool();
    const res = await pool.query<{ escalation_count: number }>(
      `
      UPDATE tester_sessions
      SET
        escalation_count = escalation_count + 1,
        last_seen_at = NOW()
      WHERE session_id = $1
        AND escalation_count < $2
      RETURNING escalation_count
      `,
      [sessionId, DEMO_LIMITS.maxEscalationsPerSession]
    );
  
    if (res.rowCount === 0) {
      return { allowed: false, remaining: 0 };
    }
  
    const used = res.rows[0].escalation_count;
    return {
      allowed: true,
      remaining: Math.max(0, DEMO_LIMITS.maxEscalationsPerSession - used),
    };
  }


  export function getRequestGeo(req: Request): RequestGeo {
    const rawCountry = req.headers.get('x-vercel-ip-country')?.trim().toUpperCase();
    const countryCode = rawCountry && /^[A-Z]{2}$/.test(rawCountry) ? rawCountry : 'UNKNOWN';
  
    const region = req.headers.get('x-vercel-ip-country-region')?.trim() || null;
  
    const rawCity = req.headers.get('x-vercel-ip-city')?.trim();
    let city: string | null = null;
    if (rawCity) {
      try {
        // Vercel URL-encodes city names (e.g. "New%20York")
        city = decodeURIComponent(rawCity);
      } catch {
        city = rawCity;
      }
    }
  
    return { countryCode, region, city };
  }