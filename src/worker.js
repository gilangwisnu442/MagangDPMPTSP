export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/api/docs")) {
      return new Response(
        JSON.stringify({ ok: false, message: "Upload dokumen R2 dinonaktifkan pada mode gratis." }),
        { status: 503, headers: { "Content-Type": "application/json" } }
      );
    }

    if (url.pathname.startsWith("/api/")) {
      return new Response(
        JSON.stringify({ ok: false, message: "API endpoint belum di-upload ke repo GitHub (functions/api/)." }),
        { status: 501, headers: { "Content-Type": "application/json" } }
      );
    }

    return env.ASSETS.fetch(request);
  },
};
