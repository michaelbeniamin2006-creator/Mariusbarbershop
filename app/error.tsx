"use client";

export default function ErrorPage() {
  return (
    <main className="mx-auto max-w-md space-y-6 px-6 py-12">
      <div>
        <h1 className="text-2xl font-semibold">Vi fikk ikke lastet siden</h1>
        <p className="mt-2 text-steel">Stemplene dine er trygt lagret. Sjekk nettet og prøv igjen.</p>
      </div>
      <button className="btn btn-main" onClick={() => location.reload()}>
        Prøv igjen
      </button>
    </main>
  );
}
