"use client";
import { useEffect, useState } from "react";
import { Contact, fields } from "./forms";
import { money } from "./data";
const title = (s: string) => s.replaceAll("_", " ");
type Row = Record<string, any>;
async function api(url: string, d?: Row) {
  const r = await fetch(
    "/api/" + url,
    d
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(d),
        }
      : {},
  );
  if (!r.ok)
    throw Error(
      r.status === 401
        ? "Sign in to continue"
        : r.status === 422
          ? "Check fields, duplicate values and references"
          : "Service unavailable • " + r.status,
    );
  return r.json();
}
export default function Admin() {
  const [db, D] = useState<Row>(),
    [key, K] = useState("overview"),
    [err, E] = useState(""),
    [edit, U] = useState<Row>(),
    [q, Q] = useState(""),
    [light, L] = useState(false),
    [closed, C] = useState(false),
    [doc, B] = useState<Row>();
  async function load() {
    try {
      D(await api("admin"));
      E("");
    } catch (e: any) {
      E(e.message);
    }
  }
  useEffect(() => {
    load();
  }, []);
  async function save(d: Row) {
    try {
      await api("admin/" + key, d);
      U(undefined);
      await load();
    } catch (e: any) {
      E(e.message);
    }
  }
  if (!db)
    return (
      <main className="wrap max-w-lg py-24">
        <h2>VS Agency</h2>
        <form
          className="box grid gap-4"
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              await api(
                "login",
                Object.fromEntries(new FormData(e.currentTarget)),
              );
              await load();
            } catch (e: any) {
              E(e.message);
            }
          }}
        >
          <label>
            Email
            <input name="email" type="email" required />
          </label>
          <label>
            Password
            <input type="password" name="password" required />
          </label>
          <button>Admin sign in</button>
          {err}
        </form>
      </main>
    );
  const r = db.records,
    leads: Row[] = r.leads,
    today = new Date().toLocaleDateString("sv-SE", {
      timeZone: "Asia/Kolkata",
    }),
    sum = (list: Row[] = []) =>
      list.reduce((s, row) => s + Number(row.amount), 0),
    paid = sum(r.payments),
    won = leads.filter((x) => x.stage === "Converted").length;
  const reminders = [
    "follow_ups",
    "domains",
    "hosting_plans",
    "maintenance_contracts",
  ]
    .flatMap((k) =>
      (r[k] || [])
        .filter((x: Row) => x.status !== "Done")
        .map((x: Row) => ({ ...x, kind: k })),
    )
    .sort((a, b) => a.due.localeCompare(b.due));
  const metrics = {
    "Total enquiries": leads.length,
    Today: leads.filter((x) => x.created.startsWith(today)).length,
    "Pending follow-ups": reminders.filter((x) => x.kind === "follow_ups")
      .length,
    Qualified: leads.filter(
      (x) => db.stages.indexOf(x.stage) >= 2 && db.stages.indexOf(x.stage) < 7,
    ).length,
    Converted: won,
    Conversion: ((100 * won) / (leads.length || 1)).toFixed(1) + "%",
    Active: r.projects?.filter((x: Row) => x.status === "Active").length,
    Completed: r.projects?.filter((x: Row) => x.status === "Completed").length,
    Received: money(paid),
    Outstanding: money(sum(r.invoice_items) - paid),
  };
  const rows: Row[] = (r[key] || []).filter((x: Row) =>
    JSON.stringify(x).toLowerCase().includes(q.toLowerCase()),
  );
  const label = (x: Row) => x.name || x.email || x.id.slice(0, 8);
  const settings = Object.fromEntries(
    (r.website_settings || []).map((x: Row) => [x.name, x.value]),
  );
  return (
    <main className={"admin " + (light ? "light" : "")}>
      <div className="tabs">
        <button onClick={() => C(!closed)}>☰ VS Agency</button>
        <button onClick={() => L(!light)}>Theme</button>
        <button
          onClick={async () => {
            await api("logout", {});
            location.reload();
          }}
        >
          Sign out
        </button>
      </div>
      <div className="md:flex gap-6">
        {!closed && (
          <aside>
            {["overview", "analytics", ...Object.keys(r)].map((k) => (
              <button
                key={k}
                className={key === k ? "" : "alt"}
                onClick={() => {
                  K(k);
                  U(undefined);
                  Q("");
                  B(undefined);
                  E("");
                }}
              >
                {title(k)}
              </button>
            ))}
          </aside>
        )}
        <div className="min-w-0 grow">
          <h2 className="capitalize">{title(key)}</h2>
          <strong role="alert">{err}</strong>
          {!r[key] ? (
            <>
              <div className="cards">
                {Object.entries(metrics).map(([x, y]) => (
                  <article className="box" key={x}>
                    {x}
                    <h3>{y ?? "—"}</h3>
                  </article>
                ))}
              </div>
              <h3>Monthly revenue</h3>
              {Array.from({ length: 6 }, (_, i) => {
                let d = new Date();
                d.setDate(1);
                d.setMonth(d.getMonth() - i);
                const m = d.toISOString().slice(0, 7),
                  v = sum(
                    r.payments?.filter((x: Row) => x.created.startsWith(m)),
                  );
                return (
                  <div key={m}>
                    {m}　<meter max={paid || 1} value={v} /> {money(v)}
                  </div>
                );
              })}
              <h3>Upcoming and overdue</h3>
              {reminders.map((x) => (
                <p key={x.id}>
                  {x.due} • {title(x.kind)} •{" "}
                  {x.name || leads.find((y) => y.id === x.lead_id)?.name}
                </p>
              ))}
            </>
          ) : (
            <>
              <input
                placeholder="Search all fields or filter by status"
                value={q}
                onChange={(e) => Q(e.target.value)}
              />
              {key === "leads" ? (
                <>
                  <details>
                    <summary>Add lead</summary>
                    <Contact manual={load} />
                  </details>
                  <details>
                    <summary>Import CSV</summary>Headers •{" "}
                    {[...fields, "consent"].join(",")}
                    <input
                      type="file"
                      accept=".csv"
                      onChange={async (e) => {
                        try {
                          const file = e.target.files?.[0];
                          if (file) {
                            const n = await api("import", {
                              csv: await file.text(),
                            });
                            await load();
                            E(n + " rows imported");
                          }
                        } catch (e: any) {
                          E(e.message);
                        }
                      }}
                    />
                  </details>
                  <a href="/api/export">Download Excel ↓</a>
                  <div className="flex gap-2 overflow-auto py-5">
                    {db.stages.map((s: string) => (
                      <div
                        className="box min-w-52"
                        key={s}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) =>
                          save({ id: e.dataTransfer.getData("text"), stage: s })
                        }
                      >
                        {s}
                        {rows
                          .filter((x) => x.stage === s)
                          .map((x) => (
                            <button
                              draggable
                              key={x.id}
                              onDragStart={(e) =>
                                e.dataTransfer.setData("text", x.id)
                              }
                              onClick={() => U(x)}
                            >
                              {x.name}
                            </button>
                          ))}
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                !["audit_logs", "lead_activities"].includes(key) && (
                  <button onClick={() => U({})}>Add record</button>
                )
              )}
              {edit && (
                <form
                  className="box cards"
                  key={edit.id || "new"}
                  onSubmit={(e) => {
                    e.preventDefault();
                    save({
                      ...Object.fromEntries(new FormData(e.currentTarget)),
                      id: edit.id,
                    });
                  }}
                >
                  {db.fields[key].map((f: string) => {
                    let choices: Row[] =
                      f === "stage"
                        ? db.stages.map((s: string) => ({ id: s, name: s }))
                        : db.refs[f] === "users"
                          ? db.users
                          : r[db.refs[f]];
                    const props = {
                      name: f,
                      defaultValue: edit[f] || "",
                      required:
                        !["website", "attribution", "user_id"].includes(f) &&
                        !(
                          key === "leads" &&
                          [
                            "email",
                            "business",
                            "industry",
                            "package",
                            "features",
                            "callback",
                            "description",
                          ].includes(f)
                        ) &&
                        !(key === "clients" && f === "lead_id"),
                    };
                    return (
                      <label key={f}>
                        {title(f)}
                        {choices ? (
                          <select {...props}>
                            <option value="">Select</option>
                            {choices.map((x) => (
                              <option value={x.id} key={x.id}>
                                {label(x)} • {x.id.slice(0, 6)}
                              </option>
                            ))}
                          </select>
                        ) : [
                            "body",
                            "description",
                            "note",
                            "value",
                            "review",
                            "bio",
                          ].includes(f) ? (
                          <textarea {...props} />
                        ) : (
                          <input
                            {...props}
                            type={
                              f === "due"
                                ? "date"
                                : f === "amount"
                                  ? "number"
                                  : "text"
                            }
                            step="0.01"
                          />
                        )}
                      </label>
                    );
                  })}
                  <button>Save</button>
                  <button type="button" onClick={() => U(undefined)}>
                    Cancel
                  </button>
                  {edit.id && r.audit_logs && (
                    <button
                      type="button"
                      onClick={() =>
                        confirm("Delete this record?") &&
                        save({ id: edit.id, remove: true })
                      }
                    >
                      Delete
                    </button>
                  )}
                </form>
              )}
              <div className="overflow-auto">
                <table>
                  <thead>
                    <tr>
                      {["Actions", "id", ...db.fields[key], "created"].map(
                        (x) => (
                          <th key={x}>{title(x)}</th>
                        ),
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((x) => (
                      <tr key={x.id}>
                        <td>
                          {!["audit_logs", "lead_activities"].includes(key) && (
                            <button onClick={() => U(x)}>Edit</button>
                          )}
                          {x.mobile && (
                            <>
                              <a href={"tel:" + x.mobile}>Call</a>{" "}
                              <a
                                href={
                                  "https://wa.me/" +
                                  (x.whatsapp || x.mobile).replace("+", "")
                                }
                              >
                                WhatsApp
                              </a>
                              {leads.filter((l) => l.mobile === x.mobile)
                                .length > 1 && " Duplicate"}
                            </>
                          )}
                          {["invoices", "quotations"].includes(key) && (
                            <button onClick={() => B(x)}>Preview PDF</button>
                          )}
                        </td>
                        {["id", ...db.fields[key], "created"].map((f) => (
                          <td key={f}>{x[f]}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {doc && (
                <article className="paper box">
                  <h2>VS Agency • {key.slice(0, -1)}</h2>
                  {settings.address || "Noida, Uttar Pradesh, India"} •{" "}
                  {settings.email} • {settings.phone}
                  <p>
                    {doc.id} • {doc.created} • Due {doc.due}
                  </p>
                  <h3>
                    {r.clients.find((x: Row) => x.id === doc.client_id)?.name}
                  </h3>
                  {(() => {
                    const base = key.slice(0, -1),
                      items = r[base + "_items"].filter(
                        (x: Row) => x[base + "_id"] === doc.id,
                      );
                    return (
                      <>
                        {items.map((x: Row) => (
                          <p key={x.id}>
                            {x.name}　{money(x.amount)}
                          </p>
                        ))}
                        <h3>Total {money(sum(items))}</h3>
                      </>
                    );
                  })()}
                  <button onClick={() => print()}>Print / Save PDF</button>
                </article>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
