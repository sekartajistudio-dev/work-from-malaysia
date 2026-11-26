// Kunci publishable memang untuk browser. Perlindungan data ada di Row Level Security Supabase.
window.TRIP_CONFIG = {
  // Lewat jembatan Cloudflare Worker (worker/wfm-api.js) supaya iPhone yang tidak bisa membuka supabase.co tetap bisa masuk.
  // Alamat cadangan (GitHub Pages): langsung ke Supabase karena jembatan Cloudflare hanya melayani pages.dev.
  SUPABASE_URL: "https://eupwwfomfvmqlibxezfh.supabase.co",
  SUPABASE_DIRECT_URL: "https://eupwwfomfvmqlibxezfh.supabase.co",
  SUPABASE_KEY: "sb_publishable_0BVYrVCU7jMb54ytEbSj0Q_YfzxeKav",
  DEPART_AT: "2026-11-25T05:15:00+07:00",
  DAY1: "2026-11-25",
  // Login memakai nama pengguna. Di balik layar diubah jadi alamat ini, tidak ada email yang dikirim.
  LOGIN_DOMAIN: "work-from-malaysia.pages.dev"
};
// versi 2026-11-24b
