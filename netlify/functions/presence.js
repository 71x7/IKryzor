// Función de Netlify: consulta tu bot por HTTP desde el servidor y lo entrega por HTTPS.
const BOT_URL = "http://node1.flamehosting.es:19106";

exports.handler = async () => {
  let data = { status: "offline" };
  try {
    const r = await fetch(BOT_URL, { signal: AbortSignal.timeout(6000) });
    data = await r.json();
  } catch (e) {}
  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=10" },
    body: JSON.stringify(data),
  };
};
