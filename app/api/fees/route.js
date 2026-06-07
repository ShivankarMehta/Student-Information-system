import { fail, ok, readJson, requireFields } from "../_utils";
import { createRow, listRows, updateRow, writeAuditLog } from "../../lib/supabaseRest";

export async function GET(request) {
  const { searchParams } = new URL(request.url);

  try {
    const data = await listRows("fees", {
      select: "*,students(first_name,last_name,admission_no,class_name,section)",
      limit: Number(searchParams.get("limit") || 50),
      filters: {
        status: searchParams.get("status") ? `eq.${searchParams.get("status")}` : undefined,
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
    const missing = requireFields(body, ["student_id", "invoice_no", "fee_type", "amount"]);

    if (missing.length) {
      return fail(`Missing required fields: ${missing.join(", ")}`, 400);
    }

    const data = await createRow("fees", body);
    await writeAuditLog({ action: "create", entity: "fees", entityId: data?.[0]?.id });
    return ok(data, { status: 201 });
  } catch (error) {
    return fail(error);
  }
}

export async function PATCH(request) {
  try {
    const body = await readJson(request);

    if (!body?.id) {
      return fail("Missing required field: id", 400);
    }

    const { id, ...payload } = body;

    if (!Object.keys(payload).length) {
      return fail("No fields to update", 400);
    }

    const data = await updateRow("fees", id, payload);
    await writeAuditLog({ action: "update", entity: "fees", entityId: id });
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}
