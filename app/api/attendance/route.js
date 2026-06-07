import { fail, ok, readJson, requireFields } from "../_utils";
import { createRow, listRows, writeAuditLog } from "../../lib/supabaseRest";

export async function GET(request) {
  const { searchParams } = new URL(request.url);

  try {
    const data = await listRows("attendance", {
      select: "*,students(first_name,last_name,admission_no)",
      limit: Number(searchParams.get("limit") || 100),
      filters: {
        attendance_date: searchParams.get("date") ? `eq.${searchParams.get("date")}` : undefined,
        class_name: searchParams.get("class") ? `eq.${searchParams.get("class")}` : undefined,
      },
    });
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request) {
  try {
    const body = await readJson(request);
    const missing = requireFields(body, ["student_id", "class_name", "section", "status"]);

    if (missing.length) {
      return fail(`Missing required fields: ${missing.join(", ")}`, 400);
    }

    const data = await createRow("attendance", body);
    await writeAuditLog({ action: "create", entity: "attendance", entityId: data?.[0]?.id });
    return ok(data, { status: 201 });
  } catch (error) {
    return fail(error);
  }
}
