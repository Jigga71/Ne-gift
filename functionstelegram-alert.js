export async function handler(event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  const { action, email } = JSON.parse(event.body || "{}");
  const BOT_TOKEN = "9000099231:AAEaiJoFH8jqoJyJjIbhBoACyogN1RQMhgE";
  const CHAT_ID = "8761696737";

  const message = `New activity on Surprise Gift!\nAction: ${action || "Unknown"}\nEmail: ${email || "N/A"}\nTime: ${new Date().toLocaleString("en-US", { timeZone: "Asia/Dhaka" })}`;

  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: CHAT_ID,
      text: message,
    }),
  });

  return { statusCode: 200, body: JSON.stringify({ ok: true }) };
}