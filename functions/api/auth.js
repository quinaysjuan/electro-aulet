export async function onRequestPost({ request, env }) {
  // Sin las tres variables configuradas nadie puede entrar.
  if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD || !env.ADMIN_TOKEN) {
    console.error("Faltan ADMIN_EMAIL, ADMIN_PASSWORD o ADMIN_TOKEN");
    return Response.json({ error: "Acceso no configurado" }, { status: 503 });
  }
  if (env.LOGIN_LIMITER) {
    const ip = request.headers.get("cf-connecting-ip") || "local";
    const { success } = await env.LOGIN_LIMITER.limit({ key: ip });
    if (!success) {
      return Response.json({ error: "Demasiados intentos. Espera un minuto." }, { status: 429 });
    }
  }
  const { email, password } = (await request.json().catch(() => null)) || {};
  if (email === env.ADMIN_EMAIL && password === env.ADMIN_PASSWORD) {
    return Response.json({ ok: true, token: env.ADMIN_TOKEN });
  }
  return Response.json({ error: "Credenciales inválidas" }, { status: 401 });
}
