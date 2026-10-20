import Link from "next/link";

type LogoProps = {
  lines: string[];
  tagline?: string;
  /** "nav" = 18px desktop / 15px mobile; "footer" = 18px / 16px. */
  size?: "nav" | "footer";
  href?: string;
  className?: string;
};

// Typeset stand-in for the stacked logo. Replace the inner markup with the
// SVG from the Canva brand kit once Dinan sends it; keep the aria-label.
export function Logo({
  lines,
  tagline,
  size = "nav",
  href = "/",
  className = "",
}: LogoProps) {
  const lineSize =
    size === "nav" ? "text-[15px] md:text-[18px]" : "text-[16px] md:text-[18px]";

  return (
    <Link
      href={href}
      aria-label={`${lines.join(" ")}, home`}
      className={`flex flex-col gap-1.5 text-white hover:text-white ${className}`}
    >
      <span aria-hidden="true" className={`t-loud block leading-[0.86] ${lineSize}`}>
        {lines.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </span>
      {tagline ? (
        <span aria-hidden="true" className="hidden text-[9px] tracking-[0.14em] md:block">
          {tagline}
        </span>
      ) : null}
    </Link>
  );
}
