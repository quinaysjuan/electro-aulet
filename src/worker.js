import { onRequestGet as getProductos, onRequestPost as postProductos, onRequestPut as putProductos, onRequestDelete as deleteProductos } from "../functions/api/productos.js";
import { onRequestGet as getAjustes, onRequestPut as putAjustes } from "../functions/api/ajustes.js";
import { onRequestPost as postAuth } from "../functions/api/auth.js";
import { onRequestPost as postUpload } from "../functions/api/upload.js";
import { onRequestGet as getFoto } from "../functions/api/fotos.js";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method.toUpperCase();

    if (path === "/api/auth" && method === "POST") {
      return postAuth({ request, env, ctx });
    }

    if (path === "/api/productos") {
      if (method === "GET") return getProductos({ request, env, ctx });
      if (method === "POST") return postProductos({ request, env, ctx });
      if (method === "PUT") return putProductos({ request, env, ctx });
      if (method === "DELETE") return deleteProductos({ request, env, ctx });
    }

    if (path === "/api/ajustes") {
      if (method === "GET") return getAjustes({ request, env, ctx });
      if (method === "PUT") return putAjustes({ request, env, ctx });
    }

    if (path === "/api/upload" && method === "POST") {
      return postUpload({ request, env, ctx });
    }

    if (path.startsWith("/fotos/") && method === "GET") {
      return getFoto({ request, env, ctx });
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response("Not found", { status: 404 });
  }
};
