import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "./style.css";
import Script from "next/script";
export default function Layout({ children }: { children: React.ReactNode }) {
  const id = process.env.GA_ID;
  return (
    <html lang="en">
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ProfessionalService",
              name: "VS Agency",
              address: "Noida, Uttar Pradesh, India",
              areaServed: "India",
              url: process.env.SITE_URL,
            }),
          }}
        />
        {id && /^G-[A-Z0-9]+$/.test(id) && (
          <>
            <Script src={"https://www.googletagmanager.com/gtag/js?id=" + id} />
            <Script id="analytics">
              {'window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","' +
                id +
                '")'}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
