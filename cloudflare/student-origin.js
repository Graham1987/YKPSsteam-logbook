// Only student operations may be called by the separate student site.
// The bearer credential is still required for every actual data request.
export async function studentOrigin(ctx, methods, handler) {
  const {request} = ctx;
  const url = new URL(request.url);
  const origin = request.headers.get('Origin');
  if (!origin || origin === url.origin) return handler(ctx);
  if (origin !== 'https://ykps-steam.netlify.app' || url.search ||
      !methods.includes(request.method === 'OPTIONS'
        ? request.headers.get('Access-Control-Request-Method') : request.method)) {
    return new Response(null, {status:403});
  }
  const response = request.method === 'OPTIONS'
    ? new Response(null, {status:204}) : await handler(ctx);
  response.headers.set('Access-Control-Allow-Origin', origin);
  response.headers.set('Access-Control-Allow-Methods', methods.join(', '));
  response.headers.set('Access-Control-Allow-Headers', 'Authorization, If-Match, X-Version, Content-Type');
  response.headers.set('Access-Control-Expose-Headers', 'X-Version, X-Head');
  response.headers.set('Access-Control-Max-Age', '600');
  response.headers.append('Vary', 'Origin');
  return response;
}
