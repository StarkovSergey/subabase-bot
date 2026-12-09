// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "jsr:@supabase/server@^1";

const DELAYED_REPLY_MS = 15 * 1000;

type TelegramUpdate = {
  message?: {
    text?: string;
    chat: { id: number };
  };
};

console.info("server started");

const sendMessage = async (chatId: number, text: string) => {
  const token = Deno.env.get("TELEGRAM_BOT_TOKEN");
  if (!token) {
    throw new Error("TELEGRAM_BOT_TOKEN is not set");
  }

  const response = await fetch(
    `https://api.telegram.org/bot${token}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text }),
    },
  );

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Telegram sendMessage failed: ${response.status} ${body}`);
  }
};

export default {
  fetch: withSupabase({ auth: "none" }, async (req) => {
    const update = (await req.json()) as TelegramUpdate;
    const message = update.message;

    if (!message?.text) {
      return Response.json({ ok: true });
    }

    const chatId = message.chat.id;
    const pingPongText = message.text;

    await sendMessage(chatId, pingPongText);

    // EdgeRuntime.waitUntil(
    //   (async () => {
    //     await new Promise((resolve) => setTimeout(resolve, 15_000));
    //     await sendMessage(chatId, `${pingPongText} 🏓`);
    //   })(),
    // );
    setTimeout(async () => {
      await sendMessage(chatId, `${pingPongText} 🏓`);
    }, DELAYED_REPLY_MS);

    return Response.json({ ok: true });
  }),
};
