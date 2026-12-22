const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type,Authorization,X-Admin-Password",
    },
  });

const isAdminAuthorized = (request, env) => {
  const expected = env.ADMIN_PASSWORD || "";
  if (!expected) return false;
  const authHeader = request.headers.get("Authorization") || "";
  const bearer = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  const custom = (request.headers.get("X-Admin-Password") || "").trim();
  return bearer === expected || custom === expected;
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type,Authorization,X-Admin-Password",
        },
      });
    }

    if (url.pathname.startsWith("/api/docs")) {
      return json({
        ok: false,
        message: "Upload dokumen R2 dinonaktifkan pada mode gratis.",
      }, 503);
    }

    if (url.pathname === "/api/pendaftar") {
      if (!env.DB) return json({ ok: false, message: "Binding DB belum terpasang." }, 500);

      if (request.method === "GET") {
        const id = url.searchParams.get("id");
        if (id) {
          const row = await env.DB.prepare("SELECT * FROM pendaftar WHERE id = ?").bind(id).first();
          if (!row) return json({ ok: false, message: "Data tidak ditemukan." }, 404);
          return json({ ok: true, data: row });
        }
        const list = await env.DB.prepare("SELECT * FROM pendaftar ORDER BY created_at DESC").all();
        return json({ ok: true, data: list.results || [] });
      }

      if (request.method === "POST") {
        const body = await request.json().catch(() => ({}));
        const id = body.id || "MGP-" + Date.now();
        await env.DB.prepare(
          `INSERT INTO pendaftar (
            id, nama, nim, instansi, prodi, wa, email, unit_tujuan, periode_mulai, periode_selesai, dokumen_json
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).bind(
          id,
          body.nama || "",
          body.nim || "",
          body.instansi || "",
          body.prodi || "",
          body.wa || "",
          body.email || "",
          body.unit_tujuan || "",
          body.periode_mulai || "",
          body.periode_selesai || "",
          JSON.stringify(body.dokumen || {})
        ).run();
        return json({ ok: true, id, message: "Pendaftaran tersimpan." }, 201);
      }
    }

    if (url.pathname === "/api/pretest" && request.method === "POST") {
      if (!env.DB) return json({ ok: false, message: "Binding DB belum terpasang." }, 500);
      const body = await request.json().catch(() => ({}));
      const pendaftarId = body.pendaftar_id || "";
      const skor = Number(body.skor ?? 0);
      const lulus = skor >= 65 ? 1 : 0;
      const statusPretest = lulus ? "LULUS" : "TIDAK_LULUS";

      await env.DB.prepare(
        "INSERT INTO pretest_logs (pendaftar_id, skor, lulus, jawaban_json) VALUES (?, ?, ?, ?)"
      ).bind(pendaftarId, skor, lulus, JSON.stringify(body.jawaban || {})).run();

      if (pendaftarId) {
        await env.DB.prepare(
          "UPDATE pendaftar SET nilai_pretest = ?, status_pretest = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
        ).bind(skor, statusPretest, pendaftarId).run();
      }

      return json({ ok: true, skor, lulus: Boolean(lulus), status_pretest: statusPretest });
    }

    if (url.pathname === "/api/perbaiki" && (request.method === "POST" || request.method === "PUT")) {
      if (!env.DB) return json({ ok: false, message: "Binding DB belum terpasang." }, 500);
      const body = await request.json().catch(() => ({}));
      if (!body.id) return json({ ok: false, message: "ID pendaftar wajib diisi." }, 400);

      await env.DB.prepare(
        `UPDATE pendaftar
         SET nama = COALESCE(NULLIF(?, ''), nama),
             wa = COALESCE(NULLIF(?, ''), wa),
             email = COALESCE(NULLIF(?, ''), email),
             dokumen_json = ?,
             status_berkas = 'MENUNGGU',
             updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`
      ).bind(
        body.nama || "",
        body.wa || "",
        body.email || "",
        JSON.stringify(body.dokumen || {}),
        body.id
      ).run();

      return json({ ok: true, message: "Perbaikan data tersimpan." });
    }

    if (url.pathname.startsWith("/api/admin")) {
      if (!env.DB) return json({ ok: false, message: "Binding DB belum terpasang." }, 500);

      if (url.pathname === "/api/admin/login" && request.method === "POST") {
        const body = await request.json().catch(() => ({}));
        const expected = env.ADMIN_PASSWORD || "";
        if (!expected || body.password !== expected) {
          return json({ ok: false, message: "Password admin salah." }, 401);
        }
        return json({ ok: true, message: "Login berhasil." });
      }

      if (!isAdminAuthorized(request, env)) {
        return json({ ok: false, message: "Unauthorized." }, 401);
      }

      if (url.pathname === "/api/admin/pendaftar" && request.method === "GET") {
        const list = await env.DB.prepare("SELECT * FROM pendaftar ORDER BY created_at DESC").all();
        return json({ ok: true, data: list.results || [] });
      }

      if (url.pathname === "/api/admin/status" && (request.method === "POST" || request.method === "PATCH")) {
        const body = await request.json().catch(() => ({}));
        await env.DB.prepare(
          "UPDATE pendaftar SET status_berkas = ?, catatan_admin = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
        ).bind(body.status_berkas || "MENUNGGU", body.catatan_admin || "", body.id).run();
        return json({ ok: true, message: "Status diperbarui." });
      }
    }

    if (url.pathname.startsWith("/api/")) {
      return json({ ok: false, message: "Endpoint tidak ditemukan." }, 404);
    }

    return env.ASSETS.fetch(request);
  },
};
