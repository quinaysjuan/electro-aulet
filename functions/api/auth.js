export async function onRequestPost({ request, env }) {
  const { email, password } = await request.json().catch(() => ({}));
  if (
    email === env.ADMIN_EMAIL &&
    password === env.ADMIN_PASSWORD &&
    env.ADMIN_TOKEN
  ) {
    return Response.json({ ok: true, token: env.ADMIN_TOKEN });
  }
  return Response.json({ error: "Credenciales inválidas" }, { status: 401 });
}
