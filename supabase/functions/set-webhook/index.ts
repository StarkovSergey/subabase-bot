// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "jsr:@supabase/server@^1";
import { telegramApiClient } from "../../src/adapters/telegramApiClient.ts";
import { config } from "../../src/config.ts";

// Registers the telegram-webhook function as the bot's webhook; idempotent, safe to call any number of times
export default {
  fetch: withSupabase({
    auth: "none",
  }, async () => {
    const webhookUrl = `${config.publicUrl}/functions/v1/telegram-webhook`;
    const result = await telegramApiClient.setWebhook(webhookUrl);
    console.log("setWebhook:", webhookUrl, result);

    return Response.json({ webhookUrl, result });
  }),
};
