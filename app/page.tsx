import { Brand } from "@/components/brand";
import { RegisterForm } from "@/components/register-form";

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-between gap-12 px-6 pt-[max(3rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
      <Brand />
      <div>
        <h1 className="text-2xl font-semibold text-balance">Fem klipp, så er det sjette gratis</h1>
        <p className="mt-2 mb-7 text-steel">
          Skriv inn navn og telefonnummer for å få stempelkortet ditt. Har du kort fra før, henter vi det fram.
        </p>
        <RegisterForm />
      </div>
    </main>
  );
}
