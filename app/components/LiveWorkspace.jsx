"use client";

import { useMemo, useState } from "react";
import { Icon } from "../components";
import { workspaceConfigs } from "../lib/workspaceConfig";

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(endpoint, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const payload = await response.json();

  if (!response.ok || !payload.ok) {
    throw new Error(payload.error || "Request failed");
  }

  return payload.data;
}

export function LiveWorkspace({ slug, initialData }) {
  const config = workspaceConfigs[slug];
  const [records, setRecords] = useState(initialData.records || []);
  const [students] = useState(initialData.students || []);
  const [form, setForm] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const rows = useMemo(() => records.map(config.mapRow), [records, config]);

  async function refresh() {
    const data = await apiRequest(config.endpoint);
    setRecords(Array.isArray(data) ? data : []);
  }

  async function handleCreate(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const payload = config.buildPayload(form, students);
      await apiRequest(config.endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setForm({});
      setShowForm(false);
      setMessage("Record saved successfully.");
      await refresh();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleUpdate(id, field, value) {
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const patchBody = config.patchTransform
        ? { id, ...config.patchTransform(field, value) }
        : { id, [field]: value };

      await apiRequest(config.endpoint, {
        method: "PATCH",
        body: JSON.stringify(patchBody),
      });
      setMessage("Record updated.");
      await refresh();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  function updateField(name, value) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  if (!initialData.ready) {
    return (
      <section className="detailPanel liveWorkspace">
        <div className="sectionHeader compact">
          <div>
            <span>Live workspace</span>
            <h2>{config.title}</h2>
          </div>
          <Icon name="cloud" size={22} />
        </div>
        <p className="workspaceNotice">
          Connect Supabase to enable live data. Add `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to `.env.local`, then run `supabase/schema.sql`.
        </p>
        <a className="primaryAction" href="/backend">Open backend setup</a>
      </section>
    );
  }

  return (
    <section className="detailPanel liveWorkspace">
      <div className="sectionHeader compact">
        <div>
          <span>Live workspace</span>
          <h2>{config.title}</h2>
          <p className="workspaceSubtitle">{config.subtitle}</p>
        </div>
        <button className="toolButton" type="button" onClick={() => setShowForm((open) => !open)} disabled={busy}>
          <Icon name="upload" size={18} /> {showForm ? "Close form" : "Add record"}
        </button>
      </div>

      {message ? <p className="workspaceMessage success">{message}</p> : null}
      {error ? <p className="workspaceMessage error">{error}</p> : null}

      {showForm ? (
        <form className="workspaceForm" onSubmit={handleCreate}>
          {config.fields.map((field) => (
            <label className="workspaceField" key={field.name}>
              <span>{field.label}{field.required ? " *" : ""}</span>
              {field.type === "student-select" ? (
                <select required={field.required} value={form[field.name] || ""} onChange={(event) => updateField(field.name, event.target.value)}>
                  <option value="">Select student</option>
                  {students.map((student) => (
                    <option value={student.id} key={student.id}>
                      {student.first_name} {student.last_name} ({student.admission_no})
                    </option>
                  ))}
                </select>
              ) : field.type === "select" ? (
                <select required={field.required} value={form[field.name] || ""} onChange={(event) => updateField(field.name, event.target.value)}>
                  <option value="">Select</option>
                  {field.options.map((option) => <option value={option} key={option}>{option}</option>)}
                </select>
              ) : (
                <input
                  required={field.required}
                  type={field.type || "text"}
                  value={form[field.name] || ""}
                  onChange={(event) => updateField(field.name, event.target.value)}
                />
              )}
            </label>
          ))}
          <div className="workspaceFormActions">
            <button className="primaryAction" type="submit" disabled={busy}>Save record</button>
            <button className="toolButton" type="button" onClick={() => setShowForm(false)} disabled={busy}>Cancel</button>
          </div>
        </form>
      ) : null}

      <div className="opsTable workspaceTable">
        <div className="opsRow workspaceHead">
          {config.columns.map((column) => <strong key={column.key}>{column.label}</strong>)}
        </div>
        {rows.length ? rows.map((row) => (
          <div className="opsRow workspaceRow" key={row.id}>
            {config.columns.map((column) => (
              column.editable ? (
                <select
                  key={column.key}
                  value={row[column.key]}
                  disabled={busy}
                  onChange={(event) => handleUpdate(row.id, column.key, event.target.value)}
                >
                  {column.options.map((option) => <option value={option} key={option}>{option}</option>)}
                </select>
              ) : (
                <span key={column.key}>{row[column.key]}</span>
              )
            ))}
          </div>
        )) : (
          <div className="workspaceEmpty">No records yet. Add the first record using the form above.</div>
        )}
      </div>
    </section>
  );
}
