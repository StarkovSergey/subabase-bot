// Setup type definitions for built-in Supabase Runtime APIs
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "jsr:@supabase/server@^1";
import { adminApi } from "../../src/presentation/admin-api.ts";

// Admin panel: list of dialogs. No authorization yet, see docs/api/admin-api.md
export default {
  fetch: withSupabase({ auth: "none" }, adminApi.dialogs),
};
