import { Fragment } from "react";

/**
 * Plain CMS text with one bit of markup: **words** become bold white.
 * Keeps every text field a simple string in Sanity (no migration needed).
 */
export function Rich({ text }: { text: string | null | undefined }) {
  if (!text) return null;
  const parts = text.split(/\*\*([\s\S]+?)\*\*/g);
  if (parts.length === 1) return <>{text}</>;
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <strong key={i} className="font-semibold text-white">
            {part}
          </strong>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}
