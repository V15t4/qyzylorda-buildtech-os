const MAX_BODY_BYTES = 12 * 1024 * 1024;
const UPSTREAM_URL = 'https://openrouter.ai/api/v1/chat/completions';

function jsonResponse(body, status, origin) {
  const headers = new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Vary': 'Origin'
  });
  if (origin) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
    headers.set('Access-Control-Allow-Headers', 'Content-Type');
    headers.set('Access-Control-Max-Age', '86400');
  }
  return new Response(JSON.stringify(body), { status, headers });
}

function allowedOrigin(request, env) {
  const origin = request.headers.get('Origin');
  const allowlist = (env.ALLOWED_ORIGINS || '')
    .split(',')
    .map(value => value.trim())
    .filter(Boolean);
  return origin && allowlist.includes(origin) ? origin : null;
}

function validVisionMessages(messages) {
  if (!Array.isArray(messages) || messages.length !== 2) return false;
  const [system, user] = messages;
  if (system?.role !== 'system' || typeof system.content !== 'string' || system.content.length > 12_000) return false;
  if (user?.role !== 'user' || !Array.isArray(user.content)) return false;
  const textPart = user.content.find(part => part?.type === 'text' && typeof part.text === 'string');
  const imagePart = user.content.find(part => part?.type === 'image_url' && typeof part.image_url?.url === 'string');
  if (!textPart || textPart.text.length > 8_000 || !imagePart) return false;
  return /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(imagePart.image_url.url);
}

export default {
  async fetch(request, env) {
    const origin = allowedOrigin(request, env);
    if (!origin) return jsonResponse({ error: 'Origin is not allowed.' }, 403, null);

    const url = new URL(request.url);
    if (url.pathname !== '/v1/chat/completions') return jsonResponse({ error: 'Not found.' }, 404, origin);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(origin) });
    if (request.method !== 'POST') return jsonResponse({ error: 'Method not allowed.' }, 405, origin);
    if (!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json')) {
      return jsonResponse({ error: 'Content-Type must be application/json.' }, 415, origin);
    }
    const contentLength = Number(request.headers.get('Content-Length') || 0);
    if (contentLength > MAX_BODY_BYTES) return jsonResponse({ error: 'Image request is too large.' }, 413, origin);
    if (!env.OPENROUTER_API_KEY) return jsonResponse({ error: 'Vision provider is not configured.' }, 503, origin);

    const clientIp = request.headers.get('CF-Connecting-IP') || 'unknown';
    const limit = await env.AI_RATE_LIMITER.limit({ key: clientIp });
    if (!limit.success) return jsonResponse({ error: 'Rate limit reached. Try again in a minute.' }, 429, origin);

    let input;
    try {
      const rawBody = await request.text();
      if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
        return jsonResponse({ error: 'Image request is too large.' }, 413, origin);
      }
      input = JSON.parse(rawBody);
    } catch {
      return jsonResponse({ error: 'Request body must be valid JSON.' }, 400, origin);
    }
    if (!validVisionMessages(input?.messages)) {
      return jsonResponse({ error: 'Expected one inspection prompt and one base64 image.' }, 400, origin);
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12_000);
    try {
      const upstream = await fetch(UPSTREAM_URL, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Authorization': `Bearer ${env.OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://v15t4.github.io/qyzylorda-buildtech-os/',
          'X-Title': 'Qyzylorda BuildTech OS'
        },
        body: JSON.stringify({
          model: env.OPENROUTER_MODEL || 'openrouter/free',
          temperature: 0.15,
          max_tokens: 1200,
          messages: input.messages
        })
      });
      const headers = new Headers({
        'Content-Type': upstream.headers.get('Content-Type') || 'application/json',
        'Cache-Control': 'no-store',
        'Vary': 'Origin',
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
      });
      if (!upstream.ok) {
        return jsonResponse({ error: `Vision provider returned HTTP ${upstream.status}.` }, upstream.status, origin);
      }
      return new Response(upstream.body, { status: upstream.status, headers });
    } catch (error) {
      const status = error?.name === 'AbortError' ? 504 : 502;
      return jsonResponse({ error: status === 504 ? 'Vision provider timed out.' : 'Vision provider is unreachable.' }, status, origin);
    } finally {
      clearTimeout(timeout);
    }
  }
};

function corsHeaders(origin) {
  return new Headers({
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    'Cache-Control': 'no-store',
    'Vary': 'Origin'
  });
}
