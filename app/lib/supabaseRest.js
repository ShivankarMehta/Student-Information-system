const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export function hasSupabaseConfig() {
  return Boolean(supabaseUrl && getAvailableKey());
}

export function hasServiceRoleKey() {
  return Boolean(serviceRoleKey);
}

function getSupabaseHeaders(prefer) {
  const key = getAvailableKey();

  if (!supabaseUrl || !key) {
    throw new Error("Missing Supabase environment variables. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to .env.local.");
  }

  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
    ...(prefer ? { Prefer: prefer } : {}),
  };
}

function getAvailableKey() {
  return serviceRoleKey || publishableKey || anonKey;
}

function tableUrl(table, query = "") {
  const base = `${supabaseUrl}/rest/v1/${table}`;
  return query ? `${base}?${query}` : base;
}

export async function listRows(table, { select = "*", order = "created_at.desc", limit = 50, filters = {} } = {}) {
  const params = new URLSearchParams({ select, order, limit: String(limit) });

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, value);
    }
  });

  const response = await fetch(tableUrl(table, params.toString()), {
    headers: getSupabaseHeaders(),
    cache: "no-store",
  });

  return parseSupabaseResponse(response);
}

export async function createRow(table, payload) {
  const response = await fetch(tableUrl(table), {
    method: "POST",
    headers: getSupabaseHeaders("return=representation"),
    body: JSON.stringify(payload),
  });

  return parseSupabaseResponse(response);
}

export async function updateRow(table, id, payload) {
  const response = await fetch(tableUrl(table, `id=eq.${id}`), {
    method: "PATCH",
    headers: getSupabaseHeaders("return=representation"),
    body: JSON.stringify(payload),
  });

  return parseSupabaseResponse(response);
}

export async function writeAuditLog({ actor, action, entity, entityId }) {
  if (!hasServiceRoleKey()) {
    return null;
  }

  return createRow("audit_logs", {
    actor: actor || "system",
    action,
    entity,
    entity_id: entityId || null,
  });
}

export async function getCounts(tables) {
  const results = await Promise.all(
    tables.map(async (table) => {
      const response = await fetch(tableUrl(table, "select=id&limit=1"), {
        method: "GET",
        headers: {
          ...getSupabaseHeaders(),
          Prefer: "count=exact",
        },
        cache: "no-store",
      });

      if (!response.ok) {
        return [table, null];
      }

      const range = response.headers.get("content-range") || "0-0/0";
      return [table, Number(range.split("/")[1] || 0)];
    })
  );

  return Object.fromEntries(results);
}

async function parseSupabaseResponse(response) {
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const message = data?.message || data?.hint || "Supabase request failed";
    throw new Error(message);
  }

  return data;
}
