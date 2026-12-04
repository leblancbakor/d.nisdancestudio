import type { Metadata } from "next";
import { BookingForm } from "@/components/forms/BookingForm";
import { CmsImage } from "@/components/ui/CmsImage";
import { Closing } from "@/components/ui/Closing";
import { Intro, PageHeader } from "@/components/ui/PageHeader";
import { Rich } from "@/components/ui/Rich";
import { getBookUsPage, getSiteSettings } from "@/lib/content";
import { jsonLd, pageMetadata } from "@/lib/seo";
import { siteUrl } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata((await getBookUsPage()).seo, "/book-us");
}

const handle = (url?: string) =>
  url?.match(/(?:instagram\.com|tiktok\.com|youtube\.com)\/(@?[\w.]+)/)?.[1]?.replace(/^@?/, "@") ?? "";

function Row({ label, value, href }: { label: string; value: string; href?: string }) {
  const inner = (
    <>
      <span>{label}</span>
      <span className="text-right text-sky normal-case">{value}</span>
    </>
  );
  return (
    <li className="border-t border-hairline first:border-t-0">
      {href ? (
        <a
          href={href}
          target={href.startsWith("http") ? "_blank" : undefined}
          rel="noopener noreferrer"
          className="flex min-h-12 items-center justify-between gap-4 text-base"
        >
          {inner}
        </a>
      ) : (
        <div className="flex min-h-12 items-center justify-between gap-4 text-base">{inner}</div>
      )}
    </li>
  );
}

export default async function BookUsPage() {
  const [page, settings] = await Promise.all([getBookUsPage(), getSiteSettings()]);
  const { social: s, address: a } = settings;
  const email = page.bookingEmail || s.email;
  const phone = page.bookingPhone || s.whatsappNumber;

  const contact = [
    email ? { label: "Email", value: email, href: `mailto:${email}?subject=${encodeURIComponent("Booking D.NIS Dance Studio")}` } : null,
    s.whatsapp ? { label: "WhatsApp", value: phone || "Open chat", href: s.whatsapp } : phone ? { label: "Phone", value: phone, href: `tel:${phone.replace(/\s/g, "")}` } : null,
    s.instagram ? { label: "Instagram", value: handle(s.instagram), href: s.instagram } : null,
    s.tiktok ? { label: "TikTok", value: handle(s.tiktok), href: s.tiktok } : null,
    s.youtube ? { label: "YouTube", value: handle(s.youtube), href: s.youtube } : null,
    a.street ? { label: "Studio", value: `${a.street}, ${a.city}`, href: a.mapsUrl || undefined } : null,
  ].filter((x): x is { label: string; value: string; href: string | undefined } => !!x);

  // What organisers can book, for Google (a Service per item, offered by the studio).
  const services = page.services.map((sv) => ({
    "@context": "https://schema.org",
    "@type": "Service",
    name: sv.title,
    description: sv.body || undefined,
    provider: { "@id": `${siteUrl}/#studio` },
    areaServed: ["Leeuwarden", "Friesland", "Netherlands"],
    url: `${siteUrl}/book-us`,
  }));

  return (
    <>
      {services.length ? <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(services)} /> : null}
      <PageHeader title={page.header.title} script={page.header.script} aside={<Intro text={page.header.intro} />} />

      {page.services.length ? (
        <section id="services" aria-labelledby="services-title" className="flex scroll-mt-24 flex-col gap-6 px-gutter pb-16 md:gap-10 md:px-gutter-lg md:pb-[120px]">
          <div className="flex flex-col gap-2.5 md:flex-row md:items-baseline md:justify-between">
            <h2 id="services-title" className="t-display text-[34px] leading-[0.98] md:text-[56px] md:leading-[0.95] md:tracking-[-0.03em]">
              {page.servicesHeading}
            </h2>
            {page.servicesScript ? (
              <p data-script className="t-script self-start text-2xl md:self-auto md:text-[30px]">
                {page.servicesScript}
              </p>
            ) : null}
          </div>
          <ul data-stagger className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {page.services.map((o) => (
              <li
                key={o.key}
                className={`relative flex min-h-[200px] flex-col justify-end gap-3 overflow-hidden px-6 py-7 md:min-h-[280px] md:p-8 ${
                  o.highlight ? "bg-brand-blue" : "border border-white/30"
                }`}
              >
                {o.image ? (
                  <>
                    <CmsImage image={o.image} alt="" sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" />
                    <div aria-hidden="true" className="absolute inset-0 bg-ground/70" />
                  </>
                ) : null}
                <h3 className="t-display relative text-[22px] tracking-[-0.02em] md:text-[26px]">{o.title}</h3>
                <p className={`relative text-[15px] leading-[1.55] ${o.image || o.highlight ? "text-white/90" : "text-muted"}`}>
                  <Rich text={o.body} />
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {page.steps.length ? (
        <section aria-labelledby="steps-title" className="on-blue flex flex-col gap-8 bg-brand-blue px-gutter py-16 md:gap-12 md:px-gutter-lg md:py-[120px]">
          <h2 id="steps-title" className="t-display text-[34px] leading-[0.98] md:text-[56px] md:leading-[0.95] md:tracking-[-0.03em]">
            {page.stepsHeading}
          </h2>
          <ol data-stagger className="grid gap-8 md:grid-cols-3 md:gap-10">
            {page.steps.map((st, i) => (
              <li key={st.key} className="flex flex-col gap-3 border-t border-white/40 pt-5">
                <span className="t-display text-[44px] leading-none text-white/90 md:text-[56px]">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="t-display text-xl tracking-[-0.01em] md:text-2xl">{st.title}</h3>
                <p className="text-[15px] leading-[1.6] text-white/90">
                  <Rich text={st.body} />
                </p>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <div className="flex flex-col gap-14 px-gutter py-16 md:grid md:grid-cols-[7fr_5fr] md:items-start md:gap-20 md:px-gutter-lg md:py-[120px]">
        <BookingForm
          services={page.services.map((sv) => sv.title)}
          copy={{ heading: page.formHeading, body: page.formBody, submit: page.submitLabel, success: page.successText }}
        />

        <aside aria-labelledby="direct-title" className="flex flex-col gap-8">
          <div className="flex flex-col gap-2 border-t border-sky pt-6 md:pt-7">
            <h2 id="direct-title" className="mb-1 text-xs tracking-[0.12em] text-sky">
              Bookings and press
            </h2>
            <ul className="selectable">{contact.map((c) => <Row key={c.label} {...c} />)}</ul>
          </div>
          {page.pressKitUrl ? (
            <a href={`${page.pressKitUrl}?dl=`} className="btn-light w-full text-center">
              Download press kit (PDF)
            </a>
          ) : null}
        </aside>
      </div>

      {page.faq.length ? (
        <section aria-labelledby="faq-title" className="flex flex-col gap-6 px-gutter pb-16 md:grid md:grid-cols-[5fr_7fr] md:gap-20 md:px-gutter-lg md:pb-[120px]">
          <h2 id="faq-title" className="t-display text-[34px] leading-[0.98] tracking-[-0.03em] md:text-[48px]">
            {page.faqHeading}
          </h2>
          <dl data-rows className="border-b border-hairline">
            {page.faq.map((f) => (
              <div key={f.key} className="flex flex-col gap-2 border-t border-hairline py-5 text-[15px] leading-[1.6] md:grid md:grid-cols-[minmax(0,280px)_1fr] md:gap-8 md:py-6">
                <dt className="font-semibold">{f.title}</dt>
                <dd className="text-muted">
                  <Rich text={f.body} />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      <Closing data={page.closing} />
    </>
  );
}
