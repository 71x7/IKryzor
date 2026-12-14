// Función de Netlify: junta el estado de tu bot con tu perfil público de Discord y lo entrega por HTTPS.
const BOT_URL = "http://node1.flamehosting.es:19106";
const USER_ID = "1155665376831611001";
const CDN = "https://cdn.discordapp.com";
const safe = (s) => typeof s === "string" && /^[A-Za-z0-9_]+$/.test(s);

let profileCache = { at: 0, data: {} };

async function getPresence() {
  try {
    const r = await fetch(BOT_URL, { signal: AbortSignal.timeout(6000) });
    return await r.json();
  } catch (e) {
    return { status: "offline" };
  }
}

// Banner, bio, insignias y decoración vienen de un servicio público de perfiles (dcdn.dstn.to).
// Se guarda 2 minutos para no consultarlo en cada visita.
async function getProfile() {
  if (Date.now() - profileCache.at < 120000) return profileCache.data;
  try {
    const r = await fetch(`https://dcdn.dstn.to/profile/${USER_ID}`, { signal: AbortSignal.timeout(6000) });
    const j = await r.json();
    const u = j.user || {};
    const p = j.user_profile || {};
    const out = {};
    if (safe(u.banner)) out.banner = `${CDN}/banners/${USER_ID}/${u.banner}.${u.banner.startsWith("a_") ? "gif" : "png"}?size=600`;
    const deco = u.avatar_decoration_data && u.avatar_decoration_data.asset;
    if (safe(deco)) out.decoration = `${CDN}/avatar-decoration-presets/${deco}.png?size=160`;
    if (typeof p.bio === "string") out.bio = p.bio.slice(0, 400);
    if (typeof p.pronouns === "string") out.pronouns = p.pronouns.slice(0, 40);
    out.badges = (Array.isArray(j.badges) ? j.badges : [])
      .filter((b) => b && safe(b.icon))
      .slice(0, 12)
      .map((b) => ({ title: String(b.description || "").slice(0, 60), icon: `${CDN}/badge-icons/${b.icon}.png` }));
    profileCache = { at: Date.now(), data: out };
    return out;
  } catch (e) {
    profileCache.at = Date.now() - 90000; // reintenta en 30 s
    return profileCache.data;
  }
}

exports.handler = async () => {
  const [presence, profile] = await Promise.all([getPresence(), getProfile()]);
  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=10" },
    body: JSON.stringify({ ...presence, ...profile }),
  };
};
