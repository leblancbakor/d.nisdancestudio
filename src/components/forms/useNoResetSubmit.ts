"use client";

import { startTransition, type FormEvent } from "react";

/**
 * React resets a form after its `action` runs, which wipes controlled
 * selects and checkboxes on a validation error. Submitting through
 * onSubmit keeps what the visitor entered; `action` stays on the form
 * so it still works without JavaScript.
 */
export function useNoResetSubmit(dispatch: (fd: FormData) => void) {
  return (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => dispatch(fd));
  };
}
