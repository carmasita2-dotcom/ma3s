import { createClient } from "@supabase/supabase-js";

// Publishable keys – safe for client code.
const SUPABASE_URL = "https://appyvczofpkglduhsuny.supabase.co";
const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_RpTTLyV0tXlL24c-yezpuQ_6pfJUNT1";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true },
});
