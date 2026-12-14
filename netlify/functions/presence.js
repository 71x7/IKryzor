// Función de Netlify: consulta tu bot por HTTP desde el servidor y lo entrega por HTTPS.
const BOT_URL = "http://node1.flamehosting.es:19106";

exports.handler = async () => {
  try {
    const r = await fetch(BOT_URL, { signal: AbortSignal.timeout(6000) });
    const data = await r.json();
    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=10" },
      body: JSON.stringify(data),
    };
  } catch (e) {
    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
      body: JSON.stringify({ status: "offline" }),
    };
  }
};
