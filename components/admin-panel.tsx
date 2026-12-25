"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useTransition } from "react";
import { findCard, findCardByPhone, reset, search, stamp } from "@/app/admin/actions";
import { formatPhone, PAID_CUTS, type Card } from "@/lib/shared";
import { Stamps } from "./stamps";

const Scanner = dynamic(() => import("./scanner").then((m) => m.Scanner), { ssr: false });

const OFFLINE = "Fikk ikke kontakt med serveren. Sjekk nettet og prøv igjen.";

type Props = { salonQr: string; salonUrl: string; initialCard: Card | null; initialError: string };

export function AdminPanel({ salonQr, salonUrl, initialCard, initialError }: Props) {
  const [card, setCard] = useState(initialCard);
  const [scanning, setScanning] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Card[] | null>(null);
  const [error, setError] = useState(initialError);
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
    // Fjern ?phone= så en oppfriskning ikke åpner forrige kunde igjen.
    window.history.replaceState(null, "", "/admin");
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
    const full = card.stamps >= PAID_CUTS;
    const doReset = () => run(() => reset(card.id, card.stamps), () => (full ? "Gratis klipp er løst inn. Kortet starter på 0." : "Kortet er nullstilt."));
    return (
      <section className="space-y-5">
        <div className="space-y-5 rounded-2xl bg-panel p-5">
          <div className="flex items-end justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-xl font-semibold break-words">{card.name}</h1>
              <p className="text-steel">{formatPhone(card.phone)}</p>
            </div>
            <p className="font-sign text-5xl leading-none tabular-nums" aria-hidden>
              {Math.min(card.stamps, PAID_CUTS)}/{PAID_CUTS}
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

        <button
          className="btn btn-main text-lg"
          disabled={busy || full}
          onClick={() =>
            run(
              () => stamp(card.id, card.stamps),
              (c) => (c.stamps >= PAID_CUTS ? "Fem klipp er nådd. Neste besøk er gratis!" : "Klippet er lagt til."),
            )
          }
        >
          +1 klipp
        </button>
        <button
          className="btn btn-gold text-lg"
          disabled={busy || !full || confirming}
          // Rett etter klipp nr. 5 gjelder gratisklippet neste besøk, så spør først da.
          onClick={() => (notice ? setConfirming(true) : doReset())}
        >
          Løs inn gratis klipp
        </button>
        {!full && <p className="text-center text-steel">Gratis klipp kan løses inn etter {PAID_CUTS} klipp.</p>}
        {full && confirming && (
          <Confirm
            text="Kunden fikk nettopp klipp nr. 5. Vil du løse inn gratisklippet allerede nå?"
            action="Løs inn"
            busy={busy}
            onCancel={() => setConfirming(false)}
            onConfirm={doReset}
          />
        )}

        <button className="btn btn-quiet" disabled={busy} onClick={() => open(null)}>
          Neste kunde
        </button>

        {!full &&
          card.stamps > 0 &&
          (confirming ? (
            <Confirm
              text={`Kunden har ikke gratis klipp ennå og mister ${card.stamps} av ${PAID_CUTS} klipp.`}
              action="Nullstill"
              busy={busy}
              onCancel={() => setConfirming(false)}
              onConfirm={doReset}
            />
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
        onScan={(scan) => {
          setScanning(false);
          startTransition(async () => {
            const r = await ("phone" in scan ? findCardByPhone(scan.phone) : findCard(scan.id)).catch(() => ({ data: undefined, error: OFFLINE }));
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
                    {c.stamps >= PAID_CUTS ? <span className="text-gold">Gratis</span> : `${c.stamps}/${PAID_CUTS}`}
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
          <p>Fem klipp, så er det sjette gratis.</p>
        </div>
        <button className="no-print btn btn-quiet mt-4" onClick={() => print()}>
          Skriv ut
        </button>
      </details>
    </div>
  );
}

function Confirm(props: {
  text: string;
  action: string;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="space-y-3 rounded-2xl border border-line p-4">
      <p>{props.text}</p>
      <div className="flex gap-3">
        <button className="btn btn-quiet" onClick={props.onCancel}>
          Avbryt
        </button>
        <button className="btn btn-main" disabled={props.busy} onClick={props.onConfirm}>
          {props.action}
        </button>
      </div>
    </div>
  );
}
