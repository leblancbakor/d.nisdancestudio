"use client";

import { useEffect, useId, useRef, useState } from "react";

export type SelectOption = {
  value: string;
  label: string;
  /** Smaller text after the label, e.g. the time. */
  sub?: string;
  /** Right-hand note, e.g. "3 spots left", "Full". */
  meta?: string;
  /** "low": highlighted (almost full); default: muted. */
  metaTone?: "low" | "muted";
  /** Shown but can't be picked (full date, closed day). */
  disabled?: boolean;
};

type Props = {
  label: string;
  name: string;
  options: SelectOption[];
  value: string;
  onChange: (v: string) => void;
  error?: string;
  hint?: string;
  placeholder?: string;
};

/**
 * Dropdown in the site's style (concept A, Dec 2026): a button that opens a
 * list with extra info per option. Keyboard: arrows, Home/End, Enter/Space,
 * Escape, and typing a letter jumps to it. The value is posted through a
 * hidden input, so forms work exactly like with a native select.
 */
export function Select({ label, name, options, value, onChange, error, hint, placeholder }: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  // The list stays mounted for a moment after closing, so it can fade out.
  const [present, setPresent] = useState(false);
  const closing = useRef<number | undefined>(undefined);
  const [active, setActive] = useState(-1);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });

  const current = options.find((o) => o.value === value);
  const enabled = (i: number) => i >= 0 && i < options.length && !options[i].disabled;
  const step = (from: number, dir: 1 | -1) => {
    for (let i = from + dir; i >= 0 && i < options.length; i += dir) if (enabled(i)) return i;
    return from;
  };
  const first = () => step(-1, 1);
  const last = () => step(options.length, -1);

  const show = () => {
    const i = options.findIndex((o) => o.value === value);
    setActive(enabled(i) ? i : first());
    window.clearTimeout(closing.current);
    setPresent(true);
    // Next frame, so the list starts from its "closed" look and animates open.
    requestAnimationFrame(() => setOpen(true));
  };
  const close = (focusButton = true) => {
    setOpen(false);
    window.clearTimeout(closing.current);
    closing.current = window.setTimeout(() => setPresent(false), 160);
    if (focusButton) button.current?.focus();
  };
  const pick = (i: number) => {
    if (!enabled(i)) return;
    onChange(options[i].value);
    close();
  };

  // Focus the list when it opens; close on a click outside.
  useEffect(() => {
    if (!open) return;
    list.current?.focus({ preventScroll: true });
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  useEffect(() => () => window.clearTimeout(closing.current), []);

  // Keep the active option in view.
  useEffect(() => {
    if (open && active >= 0) list.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const typeAhead = (key: string, now: number) => {
    typed.current = { text: (now - typed.current.at < 600 ? typed.current.text : "") + key.toLowerCase(), at: now };
    const i = options.findIndex((o, j) => enabled(j) && o.label.toLowerCase().startsWith(typed.current.text));
    if (i >= 0) setActive(i);
  };

  const onListKey = (e: React.KeyboardEvent) => {
    const keys: Record<string, () => void> = {
      ArrowDown: () => setActive((a) => step(a, 1)),
      ArrowUp: () => setActive((a) => step(a, -1)),
      Home: () => setActive(first()),
      End: () => setActive(last()),
      Enter: () => pick(active),
      " ": () => pick(active),
      Escape: () => close(),
      Tab: () => close(false),
    };
    if (keys[e.key]) {
      if (e.key !== "Tab") e.preventDefault();
      keys[e.key]();
    } else if (e.key.length === 1) typeAhead(e.key, e.timeStamp);
  };

  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div ref={root} className="relative flex flex-col gap-2">
      <span id={`${id}-label`} className="text-xs tracking-[0.12em] text-sky">
        {label}
      </span>
      <input type="hidden" name={name} value={value} />
      <button
        ref={button}
        type="button"
        id={`${id}-button`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-label ${id}-button`}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => {
          if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
            e.preventDefault();
            show();
          }
        }}
        className={`flex min-h-[52px] w-full items-center justify-between gap-4 border bg-ground/35 px-4 text-left text-[15px] tracking-[0.04em] text-white focus:outline-none focus-visible:border-sky ${
          open ? "border-sky" : error ? "border-[#ff9b8a]" : "border-white/35 hover:border-white/60"
        }`}
      >
        <span className="truncate">
          {current ? (
            <>
              {current.label}
              {current.sub ? <span className="text-white/55"> · {current.sub}</span> : null}
            </>
          ) : (
            <span className="text-white/45">{placeholder ?? ""}</span>
          )}
        </span>
        <svg aria-hidden="true" width="12" height="8" viewBox="0 0 12 8" className={`shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}>
          <path d="M1 1.5l5 5 5-5" stroke="#8DD3FF" strokeWidth="1.5" fill="none" />
        </svg>
      </button>

      {present ? (
        <ul
          ref={list}
          id={`${id}-list`}
          role="listbox"
          tabIndex={-1}
          aria-labelledby={`${id}-label`}
          aria-activedescendant={active >= 0 ? `${id}-opt-${active}` : undefined}
          onKeyDown={onListKey}
          className={`absolute inset-x-0 top-full z-30 -mt-px max-h-[320px] origin-top overflow-y-auto overscroll-contain border border-sky bg-ground shadow-[0_16px_40px_rgba(0,0,0,0.45)] transition-[opacity,transform] duration-150 ease-out focus:outline-none ${
            open ? "translate-y-0 scale-y-100 opacity-100" : "-translate-y-1.5 scale-y-[0.97] opacity-0"
          }`}
        >
          {options.map((o, i) => {
            const selected = o.value === value;
            return (
              <li
                key={o.value || i}
                id={`${id}-opt-${i}`}
                data-i={i}
                role="option"
                aria-selected={selected}
                aria-disabled={o.disabled || undefined}
                onPointerMove={() => enabled(i) && setActive(i)}
                onClick={() => pick(i)}
                className={`flex min-h-[52px] flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t transition-colors duration-150 border-white/[0.08] px-4 py-3 text-[15px] tracking-[0.04em] first:border-t-0 ${
                  o.disabled ? "cursor-not-allowed text-white/35" : "cursor-pointer text-white"
                } ${selected ? "bg-sky/15" : i === active ? "bg-white/[0.07]" : ""}`}
              >
                <span className={`whitespace-nowrap ${o.disabled ? "line-through decoration-white/35" : ""}`}>
                  {o.label}
                  {o.sub ? <span className="text-xs text-white/55"> · {o.sub}</span> : null}
                </span>
                <span className="ml-auto flex shrink-0 items-center gap-3">
                  {o.meta ? (
                    <span
                      className={
                        o.metaTone === "low"
                          ? "border border-sky/60 px-2 py-0.5 text-[11px] tracking-[0.1em] text-sky"
                          : "text-xs tracking-[0.1em] text-white/55"
                      }
                    >
                      {o.meta}
                    </span>
                  ) : null}
                  {selected ? (
                    <svg aria-hidden="true" width="14" height="10" viewBox="0 0 14 10" className="anim-pop">
                      <path d="M1 5l4 4 8-8" stroke="#8DD3FF" strokeWidth="1.6" fill="none" />
                    </svg>
                  ) : null}
                </span>
              </li>
            );
          })}
        </ul>
      ) : null}

      {hint && !error ? (
        <p id={`${id}-hint`} className="text-xs tracking-[0.06em] text-white/60">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="text-xs tracking-[0.06em] text-[#ffb4a8]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
