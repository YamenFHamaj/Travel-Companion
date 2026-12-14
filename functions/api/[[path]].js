// Cloudflare Pages Function: keeps the browser on the Pages origin while
// forwarding API calls to the Render service configured in API_ORIGIN.
export async function onRequest(context) {
  const origin = context.env.API_ORIGIN?.replace(/\/$/, '');
  if (!origin) return new Response('API_ORIGIN is not configured.', {status: 503});

  const path = Array.isArray(context.params.path)
    ? context.params.path.join('/')
    : (context.params.path || '');
  const incoming = new URL(context.request.url);
  // The Pages route already consumes the leading /api segment.  Keep the
  // remaining path unchanged so /api/v1/... reaches the API's /api/v1/...
  // endpoint (rather than the invalid /api/api/v1/... path).
  const target = new URL(`${origin}/${path}`);
  target.search = incoming.search;

  const headers = new Headers(context.request.headers);
  headers.delete('host');
  const init = {method: context.request.method, headers, redirect: 'manual'};
  if (!['GET', 'HEAD'].includes(context.request.method)) init.body = context.request.body;
  return fetch(target, init);
}
