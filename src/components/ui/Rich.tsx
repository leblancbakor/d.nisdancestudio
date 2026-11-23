import { Fragment, type ReactNode } from "react";

/**
 * Plain CMS text with a little markup, so every field stays a simple string
 * in Sanity (no migration needed):
 *   **words**   bold white
 *   Enter       line break
 *   empty line  extra space, like a new paragraph
 */
export function Rich({ text }: { text: string | null | undefined }) {
  if (!text) return null;
  const blocks = text.trim().split(/\n\s*\n/);
  return (
    <>
      {blocks.map((block, b) => (
        <Fragment key={b}>
          {b > 0 ? <span aria-hidden="true" className="block h-[1em]" /> : null}
          {block.split("\n").map((line, l) => (
            <Fragment key={l}>
              {l > 0 ? <br /> : null}
              {bold(line)}
            </Fragment>
          ))}
        </Fragment>
      ))}
    </>
  );
}

function bold(line: string): ReactNode {
  const parts = line.split(/\*\*([\s\S]+?)\*\*/g);
  if (parts.length === 1) return line;
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold text-white">
        {part}
      </strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}
