"use client";

import { useActionState } from "react";
import { register, type RegisterState } from "@/app/actions";

export function RegisterForm() {
  const [state, action, pending] = useActionState<RegisterState, FormData>(register, {});
  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className="mb-1.5 block font-medium">Navn</span>
        <input className="field" name="name" autoComplete="name" maxLength={80} required defaultValue={state.name} />
      </label>
      <label className="block">
        <span className="mb-1.5 block font-medium">Telefonnummer</span>
        <input
          className="field"
          name="phone"
          type="tel"
          autoComplete="tel"
          maxLength={25}
          required
          defaultValue={state.phone}
          aria-describedby={state.error ? "feil" : undefined}
        />
      </label>
      {state.error && (
        <p id="feil" role="alert" className="text-alarm">
          {state.error}
        </p>
      )}
      <button className="btn btn-main text-lg" disabled={pending}>
        {pending ? "Henter kortet …" : "Vis stempelkortet mitt"}
      </button>
    </form>
  );
}
