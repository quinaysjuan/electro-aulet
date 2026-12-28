import pg from "pg";

export function getClient(env) {
  const connString = env.HYPERDRIVE?.connectionString || env.DATABASE_URL;
  return new pg.Client({ connectionString: connString });
}

export function exigirAdmin(request, env) {
  const auth = request.headers.get("authorization") || "";
  const token = auth.replace(/^Bearer\s+/i, "").trim();
  if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) {
    return new Response(JSON.stringify({ error: "No autorizado" }), {
      status: 401,
      headers: { "content-type": "application/json" }
    });
  }
  return null;
}
