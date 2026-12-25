"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useTransition } from "react";
import { findCard, reset, search, stamp } from "@/app/admin/actions";
import { formatPhone, MAX_STAMPS, type Card } from "@/lib/shared";
import { Stamps } from "./stamps";

const Scanner = dynamic(() => import("./scanner").then((m) => m.Scanner), { ssr: false });

const OFFLINE = "Fikk ikke kontakt med serveren. Sjekk nettet og prøv igjen.";

export function AdminPanel({ salonQr, salonUrl }: { salonQr: string; salonUrl: string }) {
  const [card, setCard] = useState<Card | null>(null);
  const [scanning, setScanning] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Card[] | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [busy, startTransition] = useTransition();
  const latest = useRef("");

  useEffect(() => {
    const q = query.trim();
    latest.current = q;
    if (q.length < 2) return setResults(null);
    const timer = setTimeout(async () => {
      const r = await search(q).catch(() => ({ data: undefined, error: OFFLINE }));
      if (latest.current !== q) return;
      setError(r.error ?? "");
      setResults(r.data ?? null);
    }, 250);
    return () => clearTimeout(timer);
  }, [query]);

  function open(next: Card | null) {
    setCard(next);
    setError("");
    setNotice("");
    setConfirming(false);
    setQuery("");
    setResults(null);
  }

  function run(action: () => ReturnType<typeof stamp>, done: (c: Card) => string) {
    startTransition(async () => {
      const r = await action().catch(() => ({ data: undefined, error: OFFLINE }));
      setConfirming(false);
      setError(r.error ?? "");
      setNotice(r.data ? done(r.data) : "");
      if (r.data) setCard(r.data);
    });
  }

  const messages = (
    <>
      {error && (
        <p role="alert" className="text-alarm">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="text-lg font-semibold">
          {notice}
        </p>
      )}
    </>
  );

  if (card) {
    const full = card.stamps >= MAX_STAMPS;
    const doReset = () => run(() => reset(card.id, card.stamps), () => "Kortet er nullstilt.");
    return (
      <section className="space-y-5">
        <div className="space-y-5 rounded-2xl bg-panel p-5">
          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-xl font-semibold break-words">{card.name}</h1>
              <p className="text-steel">{formatPhone(card.phone)}</p>
            </div>
            <p className="font-sign text-5xl leading-none tabular-nums" aria-hidden>
              {card.stamps}/{MAX_STAMPS}
            </p>
          </div>
          <Stamps count={card.stamps} />
          <p className="text-steel">
            {card.last_stamp_at
              ? `Sist stemplet ${new Date(card.last_stamp_at).toLocaleString("nb-NO", { dateStyle: "medium", timeStyle: "short" })}`
              : "Ingen stempler ennå"}
          </p>
        </div>

        {messages}

        {/* Rett etter stempel nr. 8 gjelder gratisklippet neste besøk, så ikke tilby nullstilling da. */}
        {full && notice ? null : full ? (
          <>
            <p className="font-sign text-3xl leading-none">Dette klippet er gratis</p>
            <button className="btn btn-main text-lg" disabled={busy} onClick={doReset}>
              Gratis klipp brukt – nullstill kortet
            </button>
          </>
        ) : (
          <button
            className="btn btn-main text-lg"
            disabled={busy}
            onClick={() =>
              run(
                () => stamp(card.id, card.stamps),
                (c) => (c.stamps === MAX_STAMPS ? "Kortet er fullt. Neste klipp er gratis!" : "Stempel lagt til."),
              )
            }
          >
            Gi 1 stempel
          </button>
        )}

        <button className="btn btn-quiet" disabled={busy} onClick={() => open(null)}>
          Neste kunde
        </button>

        {!full &&
          card.stamps > 0 &&
          (confirming ? (
            <div className="space-y-3 rounded-2xl border border-line p-4">
              <p>Kortet er ikke fullt. Kunden mister {card.stamps} av {MAX_STAMPS} stempler.</p>
              <div className="flex gap-3">
                <button className="btn btn-quiet" onClick={() => setConfirming(false)}>
                  Avbryt
                </button>
                <button className="btn btn-main" disabled={busy} onClick={doReset}>
                  Nullstill
                </button>
              </div>
            </div>
          ) : (
            <button
              className="mx-auto block min-h-11 px-3 text-steel underline underline-offset-4"
              onClick={() => setConfirming(true)}
            >
              Nullstill kortet
            </button>
          ))}
      </section>
    );
  }

  if (scanning) {
    return (
      <Scanner
        onClose={() => setScanning(false)}
        onScan={(id) => {
          setScanning(false);
          startTransition(async () => {
            const r = await findCard(id).catch(() => ({ data: undefined, error: OFFLINE }));
            if (r.data) open(r.data);
            else setError(r.error ?? OFFLINE);
          });
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="no-print text-2xl font-semibold">Hvem har klippet seg?</h1>
      <div className="no-print space-y-5">
        <button
          className="btn btn-main text-lg"
          disabled={busy}
          onClick={() => {
            setError("");
            setScanning(true);
          }}
        >
          {busy ? "Henter kortet …" : "Scan kundens QR-kode"}
        </button>
        <label className="block">
          <span className="mb-1.5 block font-medium">Søk på navn eller telefonnummer</span>
          <input
            className="field"
            type="search"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        {messages}
        {results?.length === 0 && <p className="text-steel">Ingen kunder passer til søket.</p>}
        {!!results?.length && (
          <ul className="divide-y divide-line overflow-hidden rounded-2xl bg-panel">
            {results.map((c) => (
              <li key={c.id}>
                <button
                  className="flex min-h-16 w-full items-center justify-between gap-4 px-4 py-3 text-left active:bg-line"
                  onClick={() => open(c)}
                >
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{c.name}</span>
                    <span className="text-steel">{formatPhone(c.phone)}</span>
                  </span>
                  <span className="font-sign text-2xl tabular-nums">
                    {c.stamps}/{MAX_STAMPS}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <details className="border-t border-line pt-4">
        <summary className="no-print min-h-11 cursor-pointer font-medium">QR-kode til å henge opp i salongen</summary>
        <div className="mt-3 space-y-4 rounded-2xl bg-white p-8 text-center text-ink">
          <p className="font-sign text-4xl leading-none">Få stempelkort på mobilen</p>
          <div role="img" aria-label={`QR-kode til ${salonUrl}`} className="qr mx-auto max-w-72" dangerouslySetInnerHTML={{ __html: salonQr }} />
          <p>Åtte klipp, så er det neste gratis.</p>
        </div>
        <button className="no-print btn btn-quiet mt-4" onClick={() => print()}>
          Skriv ut
        </button>
      </details>
    </div>
  );
}
