import type { Metadata } from "next";
import { ContactForm } from "@/components/forms/ContactForm";
import { PageHeader } from "@/components/ui/PageHeader";
import { getContactPage, getSiteSettings } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata((await getContactPage()).seo, "/contact");
}

const handle = (url?: string) =>
  url?.match(/(?:instagram\.com|tiktok\.com)\/(@?[\w.]+)/)?.[1]?.replace(/^@?/, "@") ?? "";

function Row({ label, value, href }: { label: string; value: string; href: string }) {
  return (
    <li>
      <a
        href={href}
        target={href.startsWith("http") ? "_blank" : undefined}
        rel="noopener noreferrer"
        className="flex min-h-11 items-center justify-between gap-4 text-base"
      >
        <span>{label}</span>
        <span className="text-sky normal-case">{value}</span>
      </a>
    </li>
  );
}

export default async function ContactPage() {
  const [page, settings, { tr }] = await Promise.all([getContactPage(), getSiteSettings(), getI18n()]);
  const { address: a, social: s, scheduleSummary } = settings;
  const mapsUrl = a.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${a.street} ${a.postcode} ${a.city}`)}`;

  const direct = [
    s.whatsapp ? { label: "WhatsApp", value: s.whatsappNumber || tr.contact.openChat, href: s.whatsapp } : null,
    s.email ? { label: tr.form.email, value: s.email, href: `mailto:${s.email}` } : null,
  ].filter((x): x is { label: string; value: string; href: string } => !!x);

  const socials = [
    s.instagram ? { label: "Instagram", value: handle(s.instagram), href: s.instagram } : null,
    s.tiktok ? { label: "TikTok", value: handle(s.tiktok), href: s.tiktok } : null,
  ].filter((x): x is { label: string; value: string; href: string } => !!x);

  return (
    <>
      <PageHeader title={page.header.title} script={page.header.script} />

      <div className="flex flex-col gap-14 px-gutter pb-14 md:grid md:grid-cols-[7fr_5fr] md:items-start md:gap-20 md:px-gutter-lg md:pb-[120px]">
        <ContactForm
          copy={{
            heading: page.formHeading,
            subjectPlaceholder: page.subjectPlaceholder,
            submitLabel: page.submitLabel,
            successText: page.successText,
          }}
        />

        <div className="flex flex-col gap-8 md:gap-10">
          <div className="flex flex-col gap-2.5 border-t border-sky pt-6 md:gap-3 md:pt-7">
            <h2 className="text-xs tracking-[0.12em] text-sky">{tr.contact.studio}</h2>
            <address className="text-base not-italic leading-[1.6]">
              {a.street}
              <br />
              {a.postcode} {a.city}
            </address>
            {scheduleSummary ? <p className="text-sm text-white/70">{scheduleSummary}</p> : null}
          </div>
          {direct.length ? (
            <div className="flex flex-col gap-1.5 border-t border-hairline pt-6 md:pt-7">
              <h2 className="mb-1 text-xs tracking-[0.12em] text-sky">{tr.contact.direct}</h2>
              <ul>{direct.map((d) => <Row key={d.label} {...d} />)}</ul>
            </div>
          ) : null}
          {socials.length ? (
            <div className="flex flex-col gap-1.5 border-t border-hairline pt-6 md:pt-7">
              <h2 className="mb-1 text-xs tracking-[0.12em] text-sky">{tr.contact.social}</h2>
              <ul>
                {socials.map((d) => <Row key={d.label} {...d} />)}
                {!s.spotify ? (
                  <li className="flex min-h-11 items-center justify-between text-base text-white/50">
                    <span>Spotify</span>
                    <span>{tr.contact.comingSoon}</span>
                  </li>
                ) : (
                  <Row label="Spotify" value="Playlist" href={s.spotify} />
                )}
              </ul>
            </div>
          ) : null}
        </div>
      </div>

      {/* No embedded map: no third-party cookies, no consent banner needed. */}
      <section
        aria-labelledby="map-title"
        className="on-blue relative flex min-h-[340px] items-end overflow-hidden bg-brand-blue px-gutter py-7 md:min-h-[520px] md:px-gutter-lg md:py-12"
      >
        {page.mapWatermark ? (
          <span
            aria-hidden="true"
            className="t-display pointer-events-none absolute -right-5 -top-2.5 select-none whitespace-nowrap text-[160px] font-extrabold leading-[0.8] tracking-[-0.05em] text-ground/[0.14] md:-right-10 md:-top-5 md:text-[300px]"
          >
            {page.mapWatermark}
          </span>
        ) : null}
        <div className="relative flex flex-col gap-2.5 md:gap-3">
          <p className="text-xs tracking-[0.12em] text-sky">{tr.contact.findUs}</p>
          <h2 id="map-title" className="t-display text-2xl leading-[1.05] md:text-[40px]">
            {page.mapHeading}
          </h2>
          <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="link-underline self-start">
            {tr.contact.openMaps}
          </a>
        </div>
      </section>
    </>
  );
}
