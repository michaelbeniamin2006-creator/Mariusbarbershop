"use client";

import { useEffect, useState } from "react";

type InstallEvent = Event & { prompt: () => Promise<unknown> };

export function InstallHint() {
  const [mode, setMode] = useState<"hidden" | "ios" | "other">("hidden");
  const [event, setEvent] = useState<InstallEvent | null>(null);

  useEffect(() => {
    const standalone =
      matchMedia("(display-mode: standalone)").matches ||
      (navigator as { standalone?: boolean }).standalone === true;
    if (standalone) return;
    setMode(/iphone|ipad|ipod/i.test(navigator.userAgent) ? "ios" : "other");

    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as InstallEvent);
    };
    const onInstalled = () => setMode("hidden");
    addEventListener("beforeinstallprompt", onPrompt);
    addEventListener("appinstalled", onInstalled);
    return () => {
      removeEventListener("beforeinstallprompt", onPrompt);
      removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (mode === "hidden") return null;
  return (
    <section className="px-1">
      <h2 className="font-semibold">Ha kortet på hjemskjermen</h2>
      {event ? (
        <button
          className="btn btn-quiet mt-3"
          onClick={async () => {
            await event.prompt();
            setEvent(null);
          }}
        >
          Legg til på hjemskjermen
        </button>
      ) : (
        <p className="mt-1 text-steel">
          {mode === "ios"
            ? "Trykk på Del-knappen i Safari og velg «Legg til på Hjem-skjerm»."
            : "Åpne menyen i nettleseren og velg «Legg til på startsiden»."}
        </p>
      )}
    </section>
  );
}
