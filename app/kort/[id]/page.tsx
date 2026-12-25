import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Brand } from "@/components/brand";
import { InstallHint } from "@/components/install-hint";
import { LiveRefresh } from "@/components/live-refresh";
import { Stamps } from "@/components/stamps";
import { getCard } from "@/lib/cards";
import { qrSvg, siteOrigin } from "@/lib/qr";
import { MAX_STAMPS } from "@/lib/shared";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return {
    title: "Stempelkortet mitt – Marius barbershop",
    manifest: `/kort/${encodeURIComponent(id)}/manifest.webmanifest`,
    robots: { index: false },
  };
}

export default async function CardPage({ params }: Props) {
  const { id } = await params;
  const card = await getCard(id);
  if (!card) notFound();

  const qr = await qrSvg(`${await siteOrigin()}/kort/${card.id}`);
  const left = MAX_STAMPS - card.stamps;
  const full = left === 0;

  return (
    <main className="mx-auto max-w-md space-y-5 px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
      <Brand small />

      <section className="overflow-hidden rounded-2xl bg-panel">
        {full && <div aria-hidden className="pole h-3" />}
        <div className="p-5">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div className="min-w-0">
              {/* Bare fornavn: hvem som helst kan taste inn et telefonnummer. */}
              <h1 className="truncate text-xl font-semibold">{card.name.split(" ")[0]}</h1>
              <p className="text-steel" aria-live="polite">
                {full ? "Kortet er fullt" : `${left} klipp igjen til gratis klipp`}
              </p>
            </div>
            <p className="font-sign text-5xl leading-none tabular-nums" aria-hidden>
              {card.stamps}/{MAX_STAMPS}
            </p>
          </div>
          <Stamps count={card.stamps} />
          {full && (
            <div className="mt-5">
              <p className="font-sign text-4xl leading-none">Neste klipp er gratis!</p>
              <p className="mt-2 text-steel">Vis kortet til frisøren når du kommer.</p>
            </div>
          )}
        </div>
      </section>

      <section className="flex items-center gap-5 rounded-2xl bg-panel p-5">
        <div
          role="img"
          aria-label="Din personlige QR-kode"
          className="qr w-40 shrink-0 rounded-xl bg-white p-3"
          dangerouslySetInnerHTML={{ __html: qr }}
        />
        <div>
          <h2 className="font-semibold">Din QR-kode</h2>
          <p className="mt-1 text-steel">Frisøren scanner den når du er ferdig klippet.</p>
        </div>
      </section>

      <InstallHint />
      <LiveRefresh />
    </main>
  );
}
