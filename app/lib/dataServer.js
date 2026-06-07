import { getCounts, hasServiceRoleKey, hasSupabaseConfig, listRows } from "./supabaseRest";

export const LIVE_MODULES = ["student-sis", "admissions-crm", "fees-tuition", "attendance", "hr-payroll"];

export async function getDashboardSnapshot() {
  if (!hasServiceRoleKey()) {
    return { ready: false, counts: null };
  }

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

    return {
      ready: true,
      counts,
      generated_at: new Date().toISOString(),
    };
  } catch {
    return { ready: false, counts: null };
  }
}

export async function getHealthSnapshot() {
  return {
    configured: hasSupabaseConfig(),
    backend_ready: hasServiceRoleKey(),
  };
}

export async function getModuleRecords(slug) {
  if (!hasServiceRoleKey()) {
    return { ready: false, records: [], students: [] };
  }

  try {
    if (slug === "student-sis") {
      const records = await listRows("students", { limit: 100, order: "created_at.desc" });
      return { ready: true, records };
    }

    if (slug === "admissions-crm") {
      const records = await listRows("admissions", { limit: 100, order: "created_at.desc" });
      return { ready: true, records };
    }

    if (slug === "fees-tuition") {
      const [records, students] = await Promise.all([
        listRows("fees", {
          select: "*,students(first_name,last_name,admission_no,class_name,section)",
          limit: 100,
          order: "created_at.desc",
        }),
        listRows("students", { select: "id,first_name,last_name,admission_no", limit: 200 }),
      ]);
      return { ready: true, records, students };
    }

    if (slug === "attendance") {
      const [records, students] = await Promise.all([
        listRows("attendance", {
          select: "*,students(first_name,last_name,admission_no)",
          limit: 100,
          order: "attendance_date.desc",
        }),
        listRows("students", { select: "id,first_name,last_name,admission_no,class_name,section", limit: 200 }),
      ]);
      return { ready: true, records, students };
    }

    if (slug === "hr-payroll") {
      const records = await listRows("staff", { limit: 100, order: "created_at.desc" });
      return { ready: true, records };
    }

    return { ready: false, records: [] };
  } catch {
    return { ready: false, records: [] };
  }
}

export async function getDashboardOverview() {
  if (!hasServiceRoleKey()) {
    return { ready: false };
  }

  try {
    const [counts, students, admissions, fees, attendance, staff] = await Promise.all([
      getCounts(["students", "staff", "admissions", "attendance", "fees", "exams", "transport_routes", "library_books"]),
      listRows("students", { limit: 6, order: "created_at.desc" }),
      listRows("admissions", { limit: 6, order: "created_at.desc" }),
      listRows("fees", {
        select: "*,students(first_name,last_name,admission_no)",
        limit: 6,
        order: "created_at.desc",
      }),
      listRows("attendance", {
        select: "*,students(first_name,last_name)",
        limit: 6,
        order: "attendance_date.desc",
      }),
      listRows("staff", { limit: 4, order: "created_at.desc" }),
    ]);

    return {
      ready: true,
      counts,
      students,
      admissions,
      fees,
      attendance,
      staff,
      generated_at: new Date().toISOString(),
    };
  } catch {
    return { ready: false };
  }
}

export async function getRecentActivity() {
  if (!hasServiceRoleKey()) {
    return [];
  }

  try {
    const [admissions, fees] = await Promise.all([
      listRows("admissions", { limit: 5, order: "created_at.desc" }),
      listRows("fees", {
        select: "*,students(first_name,last_name)",
        limit: 5,
        order: "created_at.desc",
      }),
    ]);

    return [
      ...admissions.map((item) => ({
        time: formatTime(item.created_at),
        event: `New admission: ${item.applicant_name} (${item.class_applied})`,
      })),
      ...fees.map((item) => ({
        time: formatTime(item.created_at),
        event: `Fee invoice ${item.invoice_no} — ${item.fee_type}`,
      })),
    ]
      .sort((a, b) => b.time.localeCompare(a.time))
      .slice(0, 6);
  } catch {
    return [];
  }
}

function formatTime(value) {
  if (!value) {
    return "—";
  }

  return new Date(value).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
}
