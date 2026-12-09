// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "jsr:@supabase/server@^1";
import type { TelegramUpdate } from "../../src/adapters/telegramApiClient.ts";
import { config } from "../../src/config.ts";
import { telegramMessageRouter } from "../../src/presentation/telegram-message-router.ts";

console.info("server started");

export default {
  fetch: withSupabase({ auth: "none" }, async (req) => {
    if (req.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    const secret = req.headers.get("X-Telegram-Bot-Api-Secret-Token");

    if (secret !== config.webhookSecret) {
      return new Response("Unauthorized", { status: 401 });
    }

    try {
      const update = (await req.json()) as TelegramUpdate;
      await telegramMessageRouter.handleUpdate(update);
    } catch {
      // Telegram retries a webhook when it receives an error status. A valid request
      // is acknowledged even if a downstream service or malformed input fails.
    }

    return Response.json({});
  }),
};
