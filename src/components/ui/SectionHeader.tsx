import Link from "next/link";
import type { NavLink } from "@/content/types";

type Props = {
  id?: string;
  title: string;
  link?: NavLink | null;
  className?: string;
  children?: React.ReactNode;
};

// Section title left, underline link right (desktop). On mobile the link
// moves below the content, so pages pass it again at the end if needed.
export function SectionHeader({ id, title, link, className = "", children }: Props) {
  return (
    <div className={`flex items-baseline justify-between gap-6 ${className}`}>
      <h2 id={id} className="t-display text-[30px] md:text-[40px]">
        {title}
      </h2>
      {children ??
        (link ? (
          <Link href={link.href} className="link-underline hidden md:inline-block">
            {link.label}
          </Link>
        ) : null)}
    </div>
  );
}
