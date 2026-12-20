"use client";
import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  ArrowRight,
  Menu,
  X,
  MessageCircle,
  Globe,
  Layers,
  ShoppingCart,
  Code,
  PanelsTopLeft,
  Palette,
  Search,
  MapPin,
  Wrench,
  Server,
  Check,
  Tag,
  Mouse,
} from "lucide-react";
import { industries, demos, ids, slug, names, money } from "./data";
import c from "./content.json";
import { Contact, Calculator } from "./forms";
import { Industries, Portfolio, Preview } from "./show";
const Scene = dynamic(() => import("./scene"), { ssr: false });
const nav = [
  "Home",
  "Services",
  "Industries",
  "Portfolio",
  "Pricing",
  "About Us",
  "Contact",
];
const urls = [
  "",
  "services",
  "industries",
  "portfolio",
  "pricing",
  "about",
  "contact",
];
const descriptions = [
  "Turn searches into enquiries with clear service pages, local maps and contact buttons.",
  "Show products in motion with interactive scenes, responsive lighting and mobile fallbacks.",
  "Bring your catalogue, payments and orders together so shoppers can buy on any screen.",
  "Replace repetitive work with booking tools, customer accounts and custom dashboards.",
  "Keep track of contacts, reminders and sales stages in a shared workspace.",
  "Help visitors find what matters with simpler navigation and faster pages.",
  "Help search engines understand your services with metadata, structured data and clear content.",
  "Make your location easier to find with accurate hours, categories and map details.",
  "Keep your site running with backups, updates and bug fixes.",
  "Launch under your own name with DNS setup, HTTPS and hosting configuration.",
];
const answers = [
  "Starter begins at ₹4,999. See pricing for detailed scope.",
  "Allow 3–30 working days depending on the package, once content is ready.",
  "No. We guide you through content, approval and launch.",
  "Choose a package with content management to edit your own pages.",
  "Both are billed separately.",
  "Yes, we can link directly to your WhatsApp number.",
  "Yes, we design for phones, tablets and desktops.",
  "Monthly maintenance starts at ₹999.",
  "Yes. Share the current link for a review.",
  "Yes. We quote the additional scope before work starts.",
  "50% in advance and 50% before launch.",
  "Ownership, source files and third-party licences are defined in your proposal.",
  "Packages include 14 days of bug fixes.",
  "We can prepare pages for indexing. Google decides whether and where they appear.",
];
export function Logo() {
  return (
    <a className="logo" href="/">
      <svg width="52" height="38" viewBox="0 0 60 40">
        <path fill="#2871ff" d="M0 3h11l7 21L31 3h11L19 39h-6z" />
        <path
          fill="#24d9f9"
          d="M43 3h17l-6 9H40l-3 5h16l-13 21H23l6-9h7l3-5H23z"
        />
      </svg>
      VS Agency
    </a>
  );
}
export default function Site({
  path,
  config,
}: {
  path: string[];
  config: any;
}) {
  const [p = "", detail] = path,
    home = !p,
    show = (s: string) => home || p === s;
  const [open, O] = useState(false),
    [fx, F] = useState(false),
    [after, A] = useState(true);
  const settings = Object.fromEntries(
    (config.website_settings || []).map((x: any) => [x.name, x.value]),
  );
  const phone = String(settings.whatsapp || "918922811621").replace(/\D/g, ""),
    wa = phone
      ? "https://wa.me/" +
        phone +
        "?text=" +
        encodeURIComponent(
          "Hello VS Agency, I am interested in developing a professional website for my business. Please share your packages and demo websites.",
        )
      : "/contact?source=WhatsApp";
  const rates = [...names, "Additional page", "Maintenance"].map((n, i) =>
    Number(
      config.packages?.find((x: any) => x.name === n)?.amount ??
        [4999, 9999, 19999, 34999, 49999, 1000, 999][i],
    ),
  );
  const project = demos.findIndex((x) => slug(x) === detail);
  useEffect(() => {
    const u = new URLSearchParams(location.search);
    if ([...u.keys()].some((x) => x.startsWith("utm_")))
      sessionStorage.setItem(
        "utm",
        JSON.stringify(
          Object.fromEntries([...u].filter(([x]) => x.startsWith("utm_"))),
        ),
      );
    if (
      !home ||
      !matchMedia(
        "(min-width:960px) and (prefers-reduced-motion:no-preference)",
      ).matches
    )
      return;
    window.addEventListener("pointermove",()=>F(true),{once:true});
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([{ gsap }, { ScrollTrigger }]) => {
        gsap.registerPlugin(ScrollTrigger);
        gsap.to(".art", {
          scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
          y: 95,
          rotate: 4,
        });
      },
    );
  }, [home]);
  if (p === "demo")
    return (
      <main className="demo">
        <a href="/portfolio">← VS Agency • Concept Demo</a>
        <Preview live i={ids[project]} />
      </main>
    );
  return (
    <>
      <header>
        <div className="wrap bar">
          <Logo />
          <nav className={open ? "open" : ""}>
            {nav.map((x, i) => (
              <a
                key={x}
                aria-current={p === urls[i] ? "page" : undefined}
                href={"/" + urls[i]}
              >
                {x}
              </a>
            ))}
            <a className="mobile btn" href={wa}>
              {phone ? "WhatsApp" : "Contact us"}
            </a>
          </nav>
          <a className="btn consult" href="/contact?source=Navigation">
            Get Free Consultation <ArrowUpRight />
          </a>
          <button
            className="mobile"
            aria-label="Toggle navigation"
            onClick={() => O(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main className="wrap">
        {home && (
          <>
            <div
              className="hero"
              onPointerMove={(e) => {
                if (fx)
                  e.currentTarget.style.setProperty(
                    "--dx",
                    (e.clientX / innerWidth - 0.5) * 20 + "px",
                  );
              }}
            >
              <div className="copy">
                <span className="pill">
                  <i /> Website Development Agency <span>•</span> Noida, India
                </span>
                <h1>
                  We Build
                  <br />
                  Websites That
                  <br />
                  <em>Build Businesses.</em>
                </h1>
                <p>
                  From local businesses to growing brands, we create beautiful,
                  fast and functional websites that help customers discover,
                  trust and contact your business.
                </p>
                <div className="tabs">
                  <motion.a
                    whileHover={{ y: -3 }}
                    className="btn"
                    href="/contact?source=Hero"
                  >
                    Get Your Free Consultation <ArrowUpRight />
                  </motion.a>
                  <a className="btn alt" href="#work">
                    Explore Our Work <ArrowRight />
                  </a>
                </div>
                <div className="note">
                  <Tag size={17} /> Professional websites starting at{" "}
                  <b>{money(rates[0])}</b>
                </div>
              </div>
              <div className="art">
                <img
                  fetchPriority="high"
                  src="/hero.webp"
                  alt="Alpine travel website on laptop and mobile"
                />
                {fx && (
                  <div className="stars">
                    <Scene />
                  </div>
                )}
              </div>
            </div>
            <div className="strip">
              <a href="#problems">
                <Mouse /> SCROLL TO EXPLORE
              </a>
              <span>01 ━━━ 06</span>
              <a href="/portfolio">
                View concept demos <ArrowUpRight />
              </a>
            </div>
            <section id="problems">
              <h2>Is Your Business Missing Customers Online?</h2>
              <div className="cards">
                <div>
                  {[
                    "Customers cannot find your business|Searches lead nowhere without clear location details.",
                    "No professional online presence|Visitors struggle to verify your services.",
                    "Losing enquiries to competitors|People move on when they cannot contact you quickly.",
                    "Depending entirely on offline customers|Only passers-by know what you offer.",
                  ].map((s, i) => (
                    <article key={s}>
                      <b>
                        0{i + 1}　{s.split("|")[0]}
                      </b>
                      <p>{s.split("|")[1]}</p>
                    </article>
                  ))}
                </div>
                <article className="box">
                  <div className="tabs">
                    <button
                      className={after ? "alt" : ""}
                      onClick={() => A(false)}
                    >
                      Before
                    </button>
                    <button
                      className={after ? "" : "alt"}
                      onClick={() => A(true)}
                    >
                      After
                    </button>
                  </div>
                  {after ? (
                    <Preview i={0} />
                  ) : (
                    <p>
                      CarePlus • No website available
                      <br />
                      Opening hours unknown
                      <br />
                      No online enquiry option
                    </p>
                  )}
                </article>
              </div>
              <a className="btn" href="/contact">
                Let’s Take Your Business Online ↗
              </a>
            </section>
          </>
        )}
        {show("services") && (
          <section>
            <h2>Everything Your Business Needs Online.</h2>
            <div className="cards">
              {c.services.map((x, i) => {
                const Icon = [
                  Globe,
                  Layers,
                  ShoppingCart,
                  Code,
                  PanelsTopLeft,
                  Palette,
                  Search,
                  MapPin,
                  Wrench,
                  Server,
                ][i];
                return (
                  (!detail || slug(x) === detail) && (
                    <article key={x} className="box">
                      <Icon size={35} />
                      <h3>
                        <a href={"/services/" + slug(x)}>{x} ↗</a>
                      </h3>
                      <p>
                        {config.services?.find((y: any) => y.slug === slug(x))
                          ?.description || descriptions[i]}
                      </p>
                      <div className="tabs">
                        <a
                          href={
                            "/demo/" +
                            slug(demos[[0, 1, 2, 3, 5, 4, 1, 0, 3, 5][i]])
                          }
                        >
                          View example
                        </a>
                        <a className="btn" href={"/contact?features=" + x}>
                          Enquire
                        </a>
                      </div>
                    </article>
                  )
                );
              })}
            </div>
          </section>
        )}
        {show("industries") && (
          <Industries rates={rates} index={industries.findIndex((x) => slug(x) === detail)} />
        )}
        {show("portfolio") && (
          <div id="work">
            <Portfolio hide={settings.replaceDemos==="yes" && project<0}
              index={project}
              projects={
                project>=0
                  ? []
                  : config.portfolio_projects || []
              }
            />
          </div>
        )}
        {show("pricing") && (
          <section>
            <h2>Transparent Pricing. Professional Websites.</h2>
            <div className="plans">
              {c.plans.map((list, i) => (
                <article className={"box " + (i === 1 ? "best" : "")} key={i}>
                  <b>
                    {names[i]} {i === 1 && "• Recommended"}
                  </b>
                  <h3>{money(rates[i])}</h3>
                  {list.map((x) => (
                    <p key={x}>
                      <Check size={16} /> {x}
                    </p>
                  ))}
                  <a
                    className="btn"
                    href={
                      "/contact?source=Pricing&package=" +
                      encodeURIComponent(names[i])
                    }
                  >
                    Choose {names[i]}
                  </a>
                </article>
              ))}
            </div>
            <p>
              Premium 3D websites from {money(rates[4])}, subject to scope.{" "}
              <a href="/contact?package=Premium%203D">Request a quote ↗</a>
            </p>
            <p>
              Maintenance from {money(rates[6])}/month • Additional pages from{" "}
              {money(rates[5])}/page • Custom integrations quoted separately.
            </p>
            <p>
              50% advance, 50% before launch. Domain and hosting charged
              separately. Third-party charges and applicable taxes extra.
              Timelines begin after receiving required content.
            </p>
            <details>
              <summary>Compare packages</summary>
              <table>
                <tbody>
                  {c.plans.map((x, i) => (
                    <tr key={i}>
                      <th>{names[i]}</th>
                      <td>{x[0]}</td>
                      <td>{x.at(-1)}</td>
                      <td>{money(rates[i])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
            <a href="/cost-calculator">Estimate your project →</a>
          </section>
        )}
        {(home || p === "cost-calculator") && (
          <Calculator rates={rates} phone={phone} />
        )}
        {home && (
          <section>
            <h2>From Your Idea to Your Live Website.</h2>
            {c.steps.map((x, i) => (
              <motion.article
                key={x}
                className="step"
                initial={false}
                whileInView={{ borderColor: "#2563eb" }}
              >
                <b>
                  0{i + 1}　{x}
                </b>
                <p>
                  {
                    [
                      "Tell us about your customers.",
                      "We agree on pages and features.",
                      "Review the scope and confirm your slot.",
                      "Approve the look and layout.",
                      "We build the pages and integrations.",
                      "Try the site and share changes.",
                      "Go live on your domain.",
                      "Get bug fixes and optional ongoing care.",
                    ][i]
                  }
                </p>
              </motion.article>
            ))}
            <h2>Why choose VS Agency?</h2>
            <div className="cards">
              {c.benefits.map((x) => (
                <b className="box" key={x}>
                  {x}
                </b>
              ))}
            </div>
          </section>
        )}
        {show("about") && (
          <section>
            <h2>Helping Local Businesses Go Digital.</h2>
            <p>
              VS Agency is a Noida-based website development agency serving
              businesses across India. Our work starts with everyday questions
              from local customers. Where are you? What do you offer? How can I
              reach you?
            </p>
            <p>
              Our mission is to make those answers easy to find. We want small
              businesses to grow their online presence at their own pace, with
              clear costs, direct communication and control of their content.
            </p>
            <b>React • Next.js • Three.js • FastAPI • PostgreSQL</b>
            {[...(config.team || []), ...(config.testimonials || [])].map(
              (x) => (
                <article key={x.id}>
                  <img width="100" src={x.photo} alt={x.name} />
                  <h3>
                    {x.name} • {x.position || x.business}
                  </h3>
                  <p>{x.bio || x.review}</p>
                  {x.rating && <a href={x.url}>{x.rating}/5 • Project</a>}
                </article>
              ),
            )}
          </section>
        )}
        {home && (
          <section>
            <h2>Frequently asked questions</h2>
            {c.faq.map((x, i) => (
              <details key={x}>
                <summary>{x}</summary>
                <p>{answers[i]}</p>
              </details>
            ))}
          </section>
        )}
        {show("contact") && (
          <section>
            <h2>Let’s Build Your Website.</h2>
            <p><a href={wa}>WhatsApp {phone === "918922811621" ? "+91 8922811621" : "+" + phone} ↗</a></p>
            <Contact />
          </section>
        )}
        {p === "blog" && (
          <section>
            <h2>Agency journal</h2>
            {config.blog_posts?.length
              ? config.blog_posts
                  .filter((x: any) => !detail || x.slug === detail)
                  .map((x: any) => (
                    <article key={x.id}>
                      <h3>
                        <a href={"/blog/" + x.slug}>{x.title}</a>
                      </h3>
                      <p>{x.body}</p>
                    </article>
                  ))
              : "No articles published yet."}
          </section>
        )}
        {["privacy-policy", "terms-and-conditions", "refund-policy"].includes(
          p,
        ) && (
          <section>
            <h2>{p.replaceAll("-", " ")}</h2>
            <p>
              {settings[p] ||
                "Policy text has not been published. Request written terms before proceeding."}
            </p>
          </section>
        )}
        <footer>
          <Logo />
          <p>
            Noida, Uttar Pradesh • Serving India　{settings.phone}　
            {settings.email}
          </p>
          <div className="tabs">
            {[
              "blog",
              "privacy-policy",
              "terms-and-conditions",
              "refund-policy",
            ].map((x) => (
              <a key={x} href={"/" + x}>
                {x.replaceAll("-", " ")}
              </a>
            ))}
          </div>
        </footer>
      </main>
      <a
        href={wa}
        className="float"
        aria-label={
          phone ? "Chat on WhatsApp" : "WhatsApp unavailable, open contact form"
        }
      >
        <MessageCircle />
      </a>
    </>
  );
}
