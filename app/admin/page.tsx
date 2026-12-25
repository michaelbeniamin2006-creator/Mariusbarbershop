import type { Metadata } from "next";
import { AdminPanel } from "@/components/admin-panel";
import { Brand } from "@/components/brand";
import { PinForm } from "@/components/pin-form";
import { isAdmin } from "@/lib/auth";
import { qrSvg, siteOrigin } from "@/lib/qr";
import { logoutAction } from "./actions";

export const metadata: Metadata = { title: "Admin – Marius barbershop", robots: { index: false } };

export default async function AdminPage() {
  const admin = await isAdmin();
  const origin = await siteOrigin();
  return (
    <main className="mx-auto max-w-md space-y-6 px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
      <header className="no-print flex items-center justify-between">
        <Brand small />
        {admin && (
          <form action={logoutAction}>
            <button className="min-h-11 px-2 text-steel underline underline-offset-4">Logg ut</button>
          </form>
        )}
      </header>
      {admin ? <AdminPanel salonQr={await qrSvg(origin)} salonUrl={origin} /> : <PinForm />}
    </main>
  );
}
