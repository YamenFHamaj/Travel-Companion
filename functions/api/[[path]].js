// Cloudflare Pages Function: keeps the browser on the Pages origin while
// forwarding API calls to the Render service configured in API_ORIGIN.
export async function onRequest(context) {
  const origin = context.env.API_ORIGIN?.replace(/\/$/, '');
  if (!origin) return new Response('API_ORIGIN is not configured.', {status: 503});

  const path = Array.isArray(context.params.path)
    ? context.params.path.join('/')
    : (context.params.path || '');
  const incoming = new URL(context.request.url);
  // Pages removes the /api mount path before supplying context.params.path.
  // Restore it so /api/v1/... reaches the backend's /api/v1/... endpoint.
  const target = new URL(`${origin}/api/${path}`);
  target.search = incoming.search;

  const headers = new Headers(context.request.headers);
  headers.delete('host');
  const init = {method: context.request.method, headers, redirect: 'manual'};
  if (!['GET', 'HEAD'].includes(context.request.method)) init.body = context.request.body;
  return fetch(target, init);
}
