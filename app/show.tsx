import { money, industries, demos, ids, slug } from "./data";
import { useState } from "react";
export const features = [
  "Store information|Opening hours|Google Maps|Click-to-call|WhatsApp enquiries|Product categories|Home delivery information|Enquiry form",
  "Specialists|Clinic hours|Appointment requests",
  "Suites|Amenities|Availability requests",
  "Menu|Opening times|Table requests",
  "Itineraries|Departure dates|Trip planning",
  "Property listings|Location maps|Site visits",
  "Courses|Admissions|Campus tour",
  "Training plans|Class timetable|Trial requests",
  "Collections|Size guide|Lookbook",
  "Product catalogue|Directions|Store hours",
];
const headlines = [
  "Care close to home",
  "Make time for health",
  "A little more room to unwind",
  "Fresh from the fire",
  "Beyond Ordinary",
  "Find your next address",
  "Learn without limits",
  "Own your strength",
  "New silhouettes",
  "Local favourites",
];
const options = [
  "Personal care|Wellness|First aid",
  "General care|Dental|Eye care",
  "Garden room|Palace suite|Pool villa",
  "Margherita ₹350|Pesto pasta ₹420|Tiramisu ₹260",
  "Manali • 4 days|Spiti • 7 days|Kashmir • 6 days",
  "Noida • 2 BHK|Delhi • Villa|Gurugram • Studio",
  "Science|Arts|Commerce",
  "Strength|Cardio|Mobility",
  "Outerwear|Linen|Accessories",
  "Home|Kitchen|Garden",
];
const actions = [
  "Browse categories",
  "Choose speciality",
  "Explore rooms",
  "See menu",
  "Explore trips",
  "View homes",
  "Browse courses",
  "Start training",
  "See collection",
  "Shop by category",
];
export function Preview({ i, live = false }: { i: number; live?: boolean }) {
  let [choice, C] = useState(""),
    [sent, S] = useState(false);
  const title = demos[ids.indexOf(i)] || industries[i];
  return (
    <div
      className={"preview theme" + i}
      style={
        {
          "--accent": [
            "#03786e",
            "#1477ac",
            "#976432",
            "#b83211",
            "#254878",
            "#476158",
            "#462e9c",
            "#cd2323",
            "#a43862",
            "#824810",
          ][i],
        } as any
      }
    >
      <div
        className="photo"
        style={{
          backgroundPosition:
            (i % 3) * 50 + "% " + Math.floor(i / 3) * 50 + "%",
        }}
      >
        <b>{title}</b>
        <h2>{headlines[i]}</h2>
        <a href={live ? "#browse" : "/industries/" + slug(industries[i])}>
          {actions[i]} ↗
        </a>
      </div>
      {live && (
        <div id="browse" className="p-8">
          <h3>{actions[i]}</h3>
          {options[i].split("|").map((x) => (
            <button
              key={x}
              onClick={() => {
                C(x);
                S(false);
              }}
            >
              {x}
            </button>
          ))}
          {i === 0 && (
            <p>
              CarePlus • Noida • Open 9 am–9 pm daily. Ask about local delivery
              availability. No medicine orders or prescription uploads.{" "}
              <a href="https://maps.google.com/?q=Noida">Noida map</a> • Phone
              and WhatsApp unconfigured.
            </p>
          )}
          {choice && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                S(true);
              }}
            >
              <h3>{choice} enquiry</h3>
              <p>Practice form only. Use fictional details.</p>
              <input required aria-label="Sample name" placeholder="Name" />
              <input required type="date" aria-label="Callback date" />
              <button>Preview request</button>
              {sent && <p>Demo request for {choice} • Nothing was sent.</p>}
            </form>
          )}
        </div>
      )}
    </div>
  );
}
export function Industries({ index,rates }: { index: number;rates:number[] }) {
  let [i, I] = useState(Math.max(0, index));
  return (
    <section>
      <h2>Websites Designed for Your Industry.</h2>
      <div className="tabs">
        {industries.map((x, j) => (
          <button key={x} className={i === j ? "" : "alt"} onClick={() => I(j)}>
            {x}
          </button>
        ))}
      </div>
      <div className="cards">
        <Preview i={i} />
        <div className="box">
          <small>Concept Demo</small>
          <h3>{industries[i]}</h3>
          <p>
            {
              [
                "Customers call repeatedly for directions and hours.",
                "Patients struggle to find the right specialist.",
                "Guests cannot compare rooms.",
                "Diners miss menu updates.",
                "Travellers need clear itineraries.",
                "Buyers need to compare locations.",
                "Families miss admission dates.",
                "Members cannot find class times.",
                "Shoppers need help choosing sizes.",
                "Visitors cannot check your range.",
              ][i]
            }
          </p>
          <p>{features[i].split("|").join(" • ")}</p>
          <b>{i === 0 ? "Starter from "+money(rates[0]) : "Business from "+money(rates[1])}</b>
          <p>
            <a href={"/industries/" + slug(industries[i])}>Industry page ↗</a>
          </p>
          <a
            className="btn"
            href={
              "/contact?source=Industry&industry=" +
              industries[i] +
              "&features=Request+Demo"
            }
          >
            Request Demo
          </a>
        </div>
      </div>
    </section>
  );
}
export function Portfolio({
  index,
  projects,hide,
}: {
  index: number;
  projects: any[];hide:boolean;
}) {
  const [f, F] = useState(-1),
    [mobile, M] = useState(false);
  return (
    <section>
      <h2>See What We Can Build for You.</h2>
      <div className="tabs">
        {!hide && index < 0 &&
          ["All", ...ids.map((i) => industries[i])].map((x, j) => (
            <button
              key={x}
              className={f === j - 1 ? "" : "alt"}
              onClick={() => F(j - 1)}
            >
              {x}
            </button>
          ))}
        <button onClick={() => M(!mobile)}>
          {mobile ? "Desktop" : "Mobile"} preview
        </button>
      </div>
      <div className="cards">
        {projects.map((p) => (
          <article key={p.id}>
            <img loading="lazy" src={p.photo} alt={p.name} />
            <a href={p.url}>{p.name} ↗</a>
            <p>{p.features}</p>
          </article>
        ))}
        {!hide && demos.map((x, j) =>
          (index < 0 || j === index) && (f < 0 || f === j) ? (
            <article key={x}>
              <div
                style={{ maxWidth: mobile ? 310 : undefined, margin: "auto" }}
              >
                <Preview i={ids[j]} />
              </div>
              <small>Concept Demo</small>
              <h3>
                <a href={"/portfolio/" + slug(x)}>{x} ↗</a>
              </h3>
              <p>{features[ids[j]].replaceAll("|", " • ")} • Next.js / React</p>
              <div className="tabs">
                <a className="btn" href={"/demo/" + slug(x)}>
                  Live demo ↗
                </a>
                <a
                  href={"/contact?source=Portfolio&features=Website like " + x}
                >
                  Enquire about a similar website
                </a>
              </div>
            </article>
          ) : null,
        )}
      </div>
    </section>
  );
}
