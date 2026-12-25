"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/admin/actions";

export function PinForm({ phone }: { phone: string }) {
  const [state, action, pending] = useActionState<{ error?: string }, FormData>(loginAction, {});
  return (
    <form action={action} className="space-y-4 pt-10">
      <h1 className="text-2xl font-semibold">Logg inn som frisør</h1>
      <input type="hidden" name="phone" value={phone} />
      <label className="block">
        <span className="mb-1.5 block font-medium">PIN-kode</span>
        <input
          className="field text-center text-2xl tracking-[0.4em]"
          name="pin"
          type="password"
          inputMode="numeric"
          autoComplete="current-password"
          required
          autoFocus
        />
      </label>
      {state.error && (
        <p role="alert" className="text-alarm">
          {state.error}
        </p>
      )}
      <button className="btn btn-main text-lg" disabled={pending}>
        {pending ? "Logger inn …" : "Logg inn"}
      </button>
    </form>
  );
}
