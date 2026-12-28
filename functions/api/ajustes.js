import { getClient, exigirAdmin } from "./_db.js";

export async function onRequestGet({ env }) {
  const client = getClient(env);
  await client.connect();
  try {
    const { rows } = await client.query("SELECT whatsapp, direccion, horario, instagram, maps_url FROM ajustes WHERE id=1");
    return Response.json(rows[0] || {});
  } finally {
    await client.end();
  }
}

export async function onRequestPut({ request, env }) {
  const deny = exigirAdmin(request, env);
  if (deny) return deny;
  const a = await request.json();
  const client = getClient(env);
  await client.connect();
  try {
    const { rows } = await client.query(
      `INSERT INTO ajustes (id, whatsapp, direccion, horario, instagram, maps_url)
       VALUES (1,$1,$2,$3,$4,$5)
       ON CONFLICT (id) DO UPDATE SET whatsapp=EXCLUDED.whatsapp, direccion=EXCLUDED.direccion,
       horario=EXCLUDED.horario, instagram=EXCLUDED.instagram, maps_url=EXCLUDED.maps_url
       RETURNING whatsapp, direccion, horario, instagram, maps_url`,
      [a.whatsapp || "", a.direccion || "", a.horario || "", a.instagram || "", a.maps_url || ""]
    );
    return Response.json(rows[0]);
  } finally {
    await client.end();
  }
}
