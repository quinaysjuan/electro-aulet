// Entrega las fotos desde R2 sin necesidad de hacer público el bucket.
export async function onRequestGet({ request, env }) {
  const key = new URL(request.url).pathname.slice("/fotos/".length);
  const foto = /^productos\/[\w-]+\.jpg$/.test(key) ? await env.FOTOS_R2?.get(key) : null;
  if (!foto) return new Response("Foto no encontrada", { status: 404 });
  return new Response(foto.body, {
    headers: {
      "content-type": "image/jpeg",
      "cache-control": "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
      etag: foto.httpEtag
    }
  });
}
