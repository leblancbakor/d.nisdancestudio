import Link from "next/link";
import type { NavLink, SiteSettings } from "@/content/types";
import { Logo } from "./Logo";

type Item = NavLink & { external?: boolean };

function FooterLink({ item }: { item: Item }) {
  return item.external ? (
    <a href={item.href} target="_blank" rel="noopener noreferrer">
      {item.label}
    </a>
  ) : (
    <Link href={item.href}>{item.label}</Link>
  );
}

function ColumnLabel({ children }: { children: React.ReactNode }) {
  return <p className="mb-2 text-xs tracking-[0.12em] text-sky">{children}</p>;
}

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const { address, social, nav, scheduleSummary } = settings;

  const contact: Item[] = [
    { label: "WhatsApp", href: social.whatsapp ?? "/contact", external: !!social.whatsapp },
    {
      label: social.email ?? "Email",
      href: social.email ? `mailto:${social.email}` : "/contact",
    },
  ];
  const socials: Item[] = [];
  if (social.instagram) socials.push({ label: "Instagram", href: social.instagram, external: true });
  if (social.tiktok) socials.push({ label: "TikTok", href: social.tiktok, external: true });

  return (
    <footer className="border-t border-hairline text-[13px] leading-[1.6] text-muted md:text-sm md:leading-[1.7]">
      {/* Mobile: stacked rows */}
      <div className="flex flex-col gap-3.5 px-gutter py-8 md:hidden">
        <Logo lines={settings.logoLines} lineSpacing={settings.logoLineSpacing} src={settings.logoUrl} size="footer" />
        <p>
          {address.street}, {address.postcode} {address.city}
          <br />
          {scheduleSummary}
        </p>
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
          {nav.footerPages.map((item) => (
            <li key={item.href}>
              <FooterLink item={{ ...item, label: item.shortLabel ?? item.label }} />
            </li>
          ))}
        </ul>
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
          {[contact[0], ...socials, ...nav.legal.slice(0, 1)].map((item) => (
            <li key={item.label}>
              <FooterLink item={item} />
            </li>
          ))}
          {settings.kvk ? <li className="text-faint">KvK {settings.kvk}</li> : null}
        </ul>
      </div>

      {/* Desktop: four columns */}
      <div className="hidden grid-cols-4 items-start gap-8 px-gutter-lg py-12 md:grid">
        <Logo lines={settings.logoLines} lineSpacing={settings.logoLineSpacing} src={settings.logoUrl} tagline={settings.tagline} size="footer" />

        <div>
          <ColumnLabel>Studio</ColumnLabel>
          <address className="not-italic">
            {address.street}
            <br />
            {address.postcode} {address.city}
            <br />
            {scheduleSummary}
          </address>
        </div>

        <nav aria-label="Footer">
          <ColumnLabel>Pages</ColumnLabel>
          <ul>
            {nav.footerPages.map((item) => (
              <li key={item.href}>
                <FooterLink item={item} />
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <ColumnLabel>Contact</ColumnLabel>
          <ul>
            {contact.map((item) => (
              <li key={item.label}>
                <FooterLink item={item} />
              </li>
            ))}
            {socials.length ? (
              <li>
                {socials.map((item, i) => (
                  <span key={item.label}>
                    {i > 0 ? " · " : null}
                    <FooterLink item={item} />
                  </span>
                ))}
              </li>
            ) : null}
            <li>
              {nav.legal.map((item, i) => (
                <span key={item.href}>
                  {i > 0 ? " · " : null}
                  <FooterLink item={item} />
                </span>
              ))}
            </li>
            {settings.kvk ? <li className="text-faint">KvK {settings.kvk}</li> : null}
          </ul>
        </div>
      </div>
    </footer>
  );
}
