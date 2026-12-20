"use client";
import { useState, useEffect } from "react";
import { industries, names, money } from "./data";
export const fields =
  "name mobile whatsapp email business industry city website package budget features callback description".split(
    " ",
  );
const requiredFields = ["name", "mobile", "whatsapp", "city", "budget"];
const labels = [
  "Full name",
  "Mobile number",
  "WhatsApp number",
  "Email address",
  "Business name",
  "Business industry",
  "City",
  "Existing website",
  "Interested package",
  "Estimated budget",
  "Desired features",
  "Preferred callback time",
  "Project description",
];
export function Contact({ manual }: { manual?: () => void }) {
  const [msg, set] = useState(""),
    [q, Q] = useState<URLSearchParams>();
  useEffect(() => {
    let p = new URLSearchParams(location.search);
    Q(p);
  }, []);
  return (
    <form
      className="box grid gap-5 md:grid-cols-2"
      key={q?.toString() || "start"}
      onSubmit={async (e) => {
        e.preventDefault();
        let form = e.currentTarget,
          d: any = Object.fromEntries(new FormData(form));
        set("Saving…");
        try {
          const r = await fetch("/api/leads", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...d,
              consent: true,
              website: d.website || null,
              trap: d.trap || null,
              source: manual
                ? "Manual"
                : q?.get("source") || document.referrer || "Direct",
              attribution: sessionStorage.getItem("utm"),
            }),
          });
          if (!r.ok)
            throw Error(
              r.status === 422
                ? "Check your details. Use digits only for phone numbers."
                : "Enquiry service unavailable. Please retry later.",
            );
          const result = await r.json();
          form.reset();
          set("Thank you. Your enquiry has been saved. Reference " + result.id);
          manual?.();
        } catch (err: any) {
          set(err.message);
        }
      }}
    >
      <p className="md:col-span-2">Fields marked * are required.</p>
      {[
        ...requiredFields,
        ...fields.filter((f) => !requiredFields.includes(f)),
      ].map((f) => {
        const i = fields.indexOf(f);
        return (
          <label key={f}>
            {labels[i]}
            {requiredFields.includes(f) ? " *" : " (optional)"}
            <input
              name={f}
              type={
                f === "website"
                  ? "url"
                  : f === "email"
                    ? "email"
                    : i === 1 || i === 2
                      ? "tel"
                      : "text"
              }
              required={requiredFields.includes(f)}
              pattern={i === 1 || i === 2 ? "[+]?[0-9]{10,15}" : undefined}
              defaultValue={q?.get(f) || ""}
              list={f}
            />
          </label>
        );
      })}
      <datalist id="industry">
        {industries.map((x) => (
          <option key={x}>{x}</option>
        ))}
      </datalist>
      <datalist id="package">
        {[...names, "Not sure"].map((x) => (
          <option key={x}>{x}</option>
        ))}
      </datalist>
      <input hidden name="trap" autoComplete="off" />
      <label>
        <input type="checkbox" required />{" "}
        {manual
          ? "Contact consent obtained"
          : "I agree to be contacted about this project."}
      </label>
      <button disabled={msg === "Saving…"}>Submit enquiry</button>
      <strong role="status">{msg}</strong>
    </form>
  );
}
export function Calculator({
  rates,
  phone,
}: {
  rates: number[];
  phone?: string;
}) {
  let [industry, I] = useState(industries[0]),
    [plan, P] = useState(0),
    [pages, N] = useState(1),
    [opts, O] = useState<string[]>([]),
    [time, T] = useState("Standard");
  const has = (x: string) => opts.includes(x);
  let tier =
    has("E-commerce") || has("Payment integration")
      ? 3
      : has("Admin panel") && plan < 2
        ? 2
        : plan;
  let custom =
    has("Booking system") ||
    (has("SEO services") && tier !== 1) ||
    time === "Urgent" ||
    (has("3D animations") && tier === 3) ||
    (plan === 4 && tier === 3) ||
    ((plan === 4 || has("3D animations")) && has("Admin panel"));
  let amount =
    Math.max(rates[tier], has("3D animations") ? rates[4] : 0) +
    Math.max(0, pages - [1, 5, 10, 5, 1][tier]) * rates[5];
  let total =
    (custom ? "Custom quote required • Base " : "") +
    money(amount) +
    " development + " +
    money(has("Maintenance") ? rates[6] : 0) +
    "/month";
  let features = [pages + " pages", time, ...opts].join(", ");
  return (
    <section className="estimate">
      <h2>Website cost calculator</h2>
      <div className="cards">
        {[
          [industries, I, "Industry"],
          [names, (v: string) => P(names.indexOf(v)), "Website type"],
          [["Standard", "Urgent"], T, "Delivery"],
        ].map(([list, change, label]: any) => (
          <label key={label}>
            {label}
            <select onChange={(e) => change(e.target.value)}>
              {list.map((x: string) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        ))}
        <label>
          Pages
          <input
            type="number"
            min="1"
            value={pages}
            onChange={(e) => N(Math.max(1, Math.floor(+e.target.value)))}
          />
        </label>
        {[
          "Admin panel",
          "E-commerce",
          "Payment integration",
          "Booking system",
          "3D animations",
          "SEO services",
          "Maintenance",
        ].map((x) => (
          <label key={x}>
            <input
              type="checkbox"
              onChange={() =>
                O(has(x) ? opts.filter((y) => y !== x) : [...opts, x])
              }
            />{" "}
            {x}
          </label>
        ))}
      </div>
      <h3>VS Agency • Estimated quotation</h3>
      <p>
        {industry} • {names[tier]} • {features}
      </p>
      <h3>{total}</h3>
      <p>
        Indicative starting costs. Domain, hosting, taxes and third-party fees
        extra.
      </p>
      <div className="flex gap-3 flex-wrap print:hidden">
        <a
          className="btn"
          href={
            "/contact?" +
            new URLSearchParams({
              industry,
              features,
              budget: total,
              package: names[tier],
              source: "Calculator",
            })
          }
        >
          Request Final Quotation
        </a>
        <button onClick={() => print()}>Download PDF via print</button>
        <a
          className="btn alt"
          href={
            phone
              ? "https://wa.me/" +
                phone +
                "?text=" +
                encodeURIComponent(features + " " + total)
              : "/contact?source=WhatsApp"
          }
        >
          {phone ? "Discuss on WhatsApp" : "WhatsApp unavailable • Contact us"}
        </a>
      </div>
    </section>
  );
}
