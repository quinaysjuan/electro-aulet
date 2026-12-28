import { getClient, exigirAdmin } from "./_db.js";

export async function onRequestGet({ env }) {
  const client = getClient(env);
  await client.connect();
  try {
    const { rows } = await client.query(
      "SELECT id, nombre, categoria, descripcion, precio, disponible, orden, imagen_url FROM productos ORDER BY orden ASC, id ASC"
    );
    return Response.json(rows);
  } finally {
    await client.end();
  }
}

export async function onRequestPost({ request, env }) {
  const deny = exigirAdmin(request, env);
  if (deny) return deny;
  const p = await request.json();
  const client = getClient(env);
  await client.connect();
  try {
    const { rows } = await client.query(
      `INSERT INTO productos (nombre, categoria, descripcion, precio, disponible, orden, imagen_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [p.nombre, p.categoria, p.descripcion || "", p.precio ?? null, !!p.disponible, Number(p.orden) || 0, p.imagen_url || ""]
    );
    return Response.json(rows[0], { status: 201 });
  } finally {
    await client.end();
  }
}

export async function onRequestPut({ request, env }) {
  const deny = exigirAdmin(request, env);
  if (deny) return deny;
  const p = await request.json();
  const client = getClient(env);
  await client.connect();
  try {
    const { rows } = await client.query(
      `UPDATE productos SET nombre=$1, categoria=$2, descripcion=$3, precio=$4, disponible=$5, orden=$6, imagen_url=$7
       WHERE id=$8 RETURNING *`,
      [p.nombre, p.categoria, p.descripcion || "", p.precio ?? null, !!p.disponible, Number(p.orden) || 0, p.imagen_url || "", p.id]
    );
    return Response.json(rows[0]);
  } finally {
    await client.end();
  }
}

export async function onRequestDelete({ request, env }) {
  const deny = exigirAdmin(request, env);
  if (deny) return deny;
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  const client = getClient(env);
  await client.connect();
  try {
    await client.query("DELETE FROM productos WHERE id=$1", [id]);
    return Response.json({ ok: true });
  } finally {
    await client.end();
  }
}
