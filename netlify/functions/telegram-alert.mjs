export default async (req) => {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  const BOT_TOKEN = Netlify.env.get("TELEGRAM_BOT_TOKEN");
  const CHAT_ID = Netlify.env.get("TELEGRAM_CHAT_ID");

  if (!BOT_TOKEN || !CHAT_ID) {
    console.error(
      "telegram-alert: missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID environment variable",
    );
    return new Response(
      JSON.stringify({ ok: false, error: "Server not configured" }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    );
  }

  let action;
  let email;
  try {
    ({ action, email } = await req.json());
  } catch {
    // Treat an empty or invalid body as an unknown action rather than failing.
  }

  const message =
    `New activity on Surprise Gift!\n` +
    `Action: ${action || "Unknown"}\n` +
    `Email: ${email || "N/A"}\n` +
    `Time: ${new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka" })}`;

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: CHAT_ID, text: message }),
      },
    );

    const data = await res.json().catch(() => ({}));

    if (!res.ok || !data.ok) {
      console.error(
        `telegram-alert: Telegram API returned ${res.status} - ${data.description || "unknown error"}`,
      );
      return new Response(
        JSON.stringify({ ok: false, error: data.description || "Telegram API error" }),
        { status: 502, headers: { "Content-Type": "application/json" } },
      );
    }

    return new Response(JSON.stringify({ ok: true }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error(`telegram-alert: failed to reach Telegram API - ${err.message}`);
    return new Response(
      JSON.stringify({ ok: false, error: "Failed to reach Telegram API" }),
      { status: 502, headers: { "Content-Type": "application/json" } },
    );
  }
};
