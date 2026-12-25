import Link from "next/link";
import { Brand } from "@/components/brand";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-md space-y-6 px-6 py-12">
      <Brand small />
      <div>
        <h1 className="text-2xl font-semibold">Vi fant ikke dette kortet</h1>
        <p className="mt-2 text-steel">Skriv inn telefonnummeret ditt på nytt, så henter vi det fram.</p>
      </div>
      <Link href="/" className="btn btn-main">
        Finn kortet mitt
      </Link>
    </main>
  );
}
