import { exigirAdmin } from "./_db.js";

export async function onRequestPost({ request, env }) {
  const deny = exigirAdmin(request, env);
  if (deny) return deny;
  const form = await request.formData();
  const file = form.get("file");
  if (!file || !env.FOTOS_R2) {
    return Response.json({ error: "Archivo o bucket R2 no configurado" }, { status: 400 });
  }
  const key = `productos/${crypto.randomUUID()}.jpg`;
  await env.FOTOS_R2.put(key, await file.arrayBuffer(), {
    httpMetadata: { contentType: file.type || "image/jpeg" }
  });
  const base = (env.R2_PUBLIC_URL || "").replace(/\/+$/, "");
  return Response.json({ url: `${base}/${key}` });
}
