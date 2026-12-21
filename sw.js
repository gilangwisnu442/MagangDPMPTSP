/* Service Worker - Notifikasi Pendaftaran Magang DPMPTSP */
const SW_CACHE = "dpmptsp-magang-sw-v1";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    self.clients.claim().then(() => {
      if (self.registration.periodicSync) {
        return self.registration.periodicSync.register("cek-pendaftar-magang", {
          minInterval: 12 * 60 * 60 * 1000
        }).catch(() => {});
      }
    })
  );
});

async function tampilkanNotifikasiAdmin(payload) {
  const data = Object.assign({
    title: "Pendaftar Magang Baru - DPMPTSP",
    body: "Ada pendaftar magang baru atau pembaruan data. Buka Panel Admin untuk meninjau.",
    url: "./admin.html",
    tag: "pendaftar-magang-dpmptsp"
  }, payload || {});

  await self.registration.showNotification(data.title, {
    body: data.body,
    icon: "./assets/logo-dpmptsp.png",
    badge: "./assets/logo-dpmptsp.png",
    vibrate: [200, 100, 200],
    tag: data.tag,
    renotify: true,
    requireInteraction: true,
    data: { url: data.url || "./admin.html" }
  });
}

self.addEventListener("push", (event) => {
  let payload = {
    title: "Pendaftar Magang Baru - DPMPTSP",
    body: "Ada pendaftar magang baru masuk. Buka Panel Admin untuk meninjau.",
    url: "./admin.html"
  };
  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = Object.assign(payload, parsed);
    } catch (_) {
      payload.body = event.data.text() || payload.body;
    }
  }
  event.waitUntil(tampilkanNotifikasiAdmin(payload));
});

self.addEventListener("message", (event) => {
  const msg = event.data || {};
  if (msg.type === "SHOW_ADMIN_NOTIFICATION") {
    event.waitUntil(tampilkanNotifikasiAdmin(msg.payload));
  }
});

self.addEventListener("periodicsync", (event) => {
  if (event.tag === "cek-pendaftar-magang") {
    event.waitUntil(
      tampilkanNotifikasiAdmin({
        title: "Pengingat Panel Admin Magang - DPMPTSP",
        body: "Cek pendaftar magang baru, nilai Pre-Test, dan verifikasi berkas di Panel Admin.",
        url: "./admin.html",
        tag: "dpmptsp-periodic-check"
      })
    );
  }
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || "./admin.html";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ("focus" in client) {
          client.navigate(targetUrl);
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
