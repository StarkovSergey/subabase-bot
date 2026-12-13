// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "jsr:@supabase/server@^1";

// Public liveness check: proves this deployment is the Supabase one.
// No secrets and no calls to other services.
export default {
  fetch: withSupabase({ auth: "none" }, async () => {
    return Response.json({ status: "ok" });
  }),
};
