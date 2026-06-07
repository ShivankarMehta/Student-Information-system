import { NextResponse } from "next/server";

export function ok(data, init) {
  return NextResponse.json({ ok: true, data }, init);
}

export function fail(error, status = 500) {
  return NextResponse.json(
    {
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    },
    { status }
  );
}

export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export function requireFields(body, fields) {
  if (!body || typeof body !== "object") {
    return fields;
  }

  return fields.filter((key) => body[key] === undefined || body[key] === null || body[key] === "");
}
