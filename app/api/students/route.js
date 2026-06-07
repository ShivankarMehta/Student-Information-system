import { fail, ok, readJson, requireFields } from "../_utils";
import { createRow, listRows, updateRow, writeAuditLog } from "../../lib/supabaseRest";

export async function GET(request) {
  const { searchParams } = new URL(request.url);

  try {
    const data = await listRows("students", {
      limit: Number(searchParams.get("limit") || 50),
      filters: {
        class_name: searchParams.get("class") ? `eq.${searchParams.get("class")}` : undefined,
        section: searchParams.get("section") ? `eq.${searchParams.get("section")}` : undefined,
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
    const missing = requireFields(body, ["admission_no", "first_name", "last_name", "class_name", "section"]);

    if (missing.length) {
      return fail(`Missing required fields: ${missing.join(", ")}`, 400);
    }

    const data = await createRow("students", body);
    await writeAuditLog({ action: "create", entity: "students", entityId: data?.[0]?.id });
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

    const data = await updateRow("students", id, payload);
    await writeAuditLog({ action: "update", entity: "students", entityId: id });
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}
