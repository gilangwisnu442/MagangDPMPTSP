import { onRequest as pendaftarApi } from "../functions/api/pendaftar.js";
import { onRequest as pretestApi } from "../functions/api/pretest.js";
import { onRequest as perbaikiApi } from "../functions/api/perbaiki.js";
import { onRequest as adminApi } from "../functions/api/admin.js";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const context = { request, env, ctx, params: {} };

    if (url.pathname.startsWith("/api/pendaftar") && typeof pendaftarApi === "function") {
      return pendaftarApi(context);
    }
    if (url.pathname.startsWith("/api/pretest") && typeof pretestApi === "function") {
      return pretestApi(context);
    }
    if (url.pathname.startsWith("/api/perbaiki") && typeof perbaikiApi === "function") {
      return perbaikiApi(context);
    }
    if (url.pathname.startsWith("/api/admin") && typeof adminApi === "function") {
      return adminApi(context);
    }
    if (url.pathname.startsWith("/api/docs")) {
      return new Response(
        JSON.stringify({ ok: false, message: "Upload dokumen R2 dinonaktifkan pada mode gratis." }),
        { status: 503, headers: { "Content-Type": "application/json" } }
      );
    }

    return env.ASSETS.fetch(request);
  },
};
