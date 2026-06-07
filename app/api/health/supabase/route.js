import { fail, ok } from "../../_utils";
import { getCounts, hasServiceRoleKey, hasSupabaseConfig } from "../../../lib/supabaseRest";

export async function GET() {
  if (!hasSupabaseConfig()) {
    return ok({
      connected: false,
      message: "Supabase env vars are not configured yet.",
      required: ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"],
    });
  }

  if (!hasServiceRoleKey()) {
    return ok({
      connected: true,
      message: "Supabase URL and publishable key are configured. Add SUPABASE_SERVICE_ROLE_KEY for server-side database reads/writes through API routes.",
      backend_ready: false,
    });
  }

  try {
    const counts = await getCounts(["students", "staff", "admissions", "attendance", "fees"]);
    return ok({ connected: true, counts });
  } catch (error) {
    return fail(error);
  }
}
