import { fail, ok } from "../_utils";
import { getCounts } from "../../lib/supabaseRest";

export async function GET() {
  try {
    const counts = await getCounts([
      "students",
      "staff",
      "admissions",
      "attendance",
      "fees",
      "exams",
      "transport_routes",
      "library_books",
    ]);

    return ok({
      counts,
      generated_at: new Date().toISOString(),
    });
  } catch (error) {
    return fail(error);
  }
}
