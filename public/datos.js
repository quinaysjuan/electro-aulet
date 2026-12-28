(() => {
  const semilla = [
    ["Sonido y Televisión","Sonido y TV","Televisores marca Challenger, Caixun, LG y Samsung."],
    ["Nevecones surtidos","Refrigeración",""],
    ["Neveras Inverter","Refrigeración","Variedad en marcas y litros según disponibilidad."],
    ["Refrigerador panorámico","Refrigeración","Refrigerador exhibidor marca Akaryi."],
    ["Congeladores horizontales","Refrigeración","Congeladores surtidos marca Electrolux, tapa cerrada."],
    ["Torre de lavado","Lavado",""],
    ["Lavadoras","Lavado","Lavadoras Electrolux, Whirlpool y LG."]
  ].map(([nombre,categoria,descripcion],i) => ({id:i+1,nombre,categoria,descripcion,precio:null,disponible:true,orden:i+1,imagen_url:`img/p${i+1}.jpg`}));

  const baseAjustes = {
    whatsapp: "573105445419",
    direccion: "Cl. 23 #35-86, Cristóbal Colón, Cali, Valle del Cauca",
    horario: "Lun–Sáb · Cierra a las 6:00 p.m.",
    instagram: "https://www.instagram.com/electrooutletcali/?hl=es-la",
    maps_url: "https://maps.google.com/?q=Cl.+23+%2335-86,+Cristobal+Colon,+Cali"
  };

  const leer = (k,d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const poner = (k,v) => localStorage.setItem(k, JSON.stringify(v));
  const token = () => sessionStorage.getItem("eo_admin_token") || "";
  const headersAuth = () => ({ "content-type": "application/json", ...(token() ? { authorization: `Bearer ${token()}` } : {}) });

  async function api(url, opts = {}) {
    const res = await fetch(url, opts);
    if (res.status === 404) return null;
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  window.DB = {
    demo: false,
    async productos() {
      const r = await api("/api/productos");
      if (r === null) { this.demo = true; return leer("eo_productos", semilla).sort((a,b) => a.orden - b.orden); }
      return r;
    },
    async guardar(p) {
      const r = await api("/api/productos", {
        method: p.id ? "PUT" : "POST",
        headers: headersAuth(),
        body: JSON.stringify(p)
      });
      if (r === null) {
        const l = leer("eo_productos", semilla), i = l.findIndex(x => x.id === p.id);
        if (i >= 0) l[i] = p; else l.push({...p, id: Date.now()});
        return poner("eo_productos", l);
      }
      return r;
    },
    async borrar(id) {
      const r = await api(`/api/productos?id=${encodeURIComponent(id)}`, { method: "DELETE", headers: headersAuth() });
      if (r === null) return poner("eo_productos", leer("eo_productos", semilla).filter(x => x.id !== id));
    },
    async ajustes() {
      const r = await api("/api/ajustes");
      if (r === null) return {...baseAjustes, ...leer("eo_ajustes", {})};
      return {...baseAjustes, ...r};
    },
    async guardarAjustes(a) {
      const payload = {...baseAjustes, ...a};
      const r = await api("/api/ajustes", { method: "PUT", headers: headersAuth(), body: JSON.stringify(payload) });
      if (r === null) return poner("eo_ajustes", payload);
      return r;
    },
    async subirImagen(archivo) {
      const img = await createImageBitmap(archivo), k = Math.min(1, 1400 / Math.max(img.width, img.height));
      const c = Object.assign(document.createElement("canvas"), {width: img.width*k, height: img.height*k});
      const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0,0,c.width,c.height); g.drawImage(img,0,0,c.width,c.height);
      const blob = await new Promise(r => c.toBlob(r, "image/jpeg", .85));
      const fd = new FormData(); fd.append("file", blob, "producto.jpg");
      const res = await fetch("/api/upload", { method: "POST", headers: token() ? { authorization: `Bearer ${token()}` } : {}, body: fd });
      if (res.status === 404) return c.toDataURL("image/jpeg", .8);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error subiendo imagen");
      return data.url;
    },
    async sesion() {
      if (token()) return true;
      const probe = await fetch("/api/productos", { method: "POST", headers: headersAuth(), body: "{}" });
      if (probe.status === 404) { this.demo = true; return true; }
      return false;
    },
    async entrar(email, password) {
      const r = await api("/api/auth", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password }) });
      if (r?.token) sessionStorage.setItem("eo_admin_token", r.token);
    },
    async salir() { sessionStorage.removeItem("eo_admin_token"); }
  };
  window.esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  window.pesos = n => n == null || n === "" ? "Consultar precio" : new Intl.NumberFormat("es-CO",{style:"currency",currency:"COP",maximumFractionDigits:0}).format(n);
})();
