"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="flex w-full max-w-sm flex-col gap-5">
      <label className="flex flex-col gap-2">
        <span className="text-xs tracking-[0.12em] text-sky">PASSWORD</span>
        <input
          type="password"
          name="password"
          required
          autoFocus
          autoComplete="current-password"
          className="border-b border-hairline bg-transparent py-3 text-base text-white outline-none focus:border-sky"
        />
      </label>
      {state.error ? (
        <p role="alert" className="text-sm text-[#ff8a8a]">
          {state.error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? "Checking…" : "Log in"}
      </button>
    </form>
  );
}
